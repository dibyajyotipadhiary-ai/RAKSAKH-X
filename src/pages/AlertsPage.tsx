import * as React from "react";
import {
  Bell,
  Layers,
  CheckSquare,
  RefreshCw,
  AlertCircle,
  Radio,
  Wifi,
  WifiOff,
  Flag,
  Globe,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import { AlertCard } from "@/features/alerts/AlertCard";
import { AlertFilters, type AlertFilterValues } from "@/features/alerts/AlertFilters";
import { AlertMergeModal } from "@/features/alerts/AlertMergeModal";
import { LocationPermissionCard } from "@/components/LocationPermissionCard";
import { DataSourceStatusPanel } from "@/components/DataSourceStatusPanel";
import { Button } from "@/components/ui/button";
import { HourglassLoader } from "@/components/ui/hourglass-loader";
import { AppleLiquidAlertsNav } from "@/components/navbar/AppleLiquidGlassNav";
import { useLiveAlerts } from "@/features/alerts/useLiveAlerts";
import { useUserLocation, calculateHaversineKm } from "@/hooks/useUserLocation";
import { useLanguageStore } from "@/stores/languageStore";
import { toast } from "@/stores/toastStore";
import type { DetailedAlert } from "@/features/alerts/types";
import type { SeverityLevel } from "@/types";

const INITIAL_FILTERS: AlertFilterValues = {
  search: "",
  severity: "all",
  hazardType: "all",
  source: "all",
  state: "all",
  status: "all",
  minConfidence: 0,
  timeframe: "all",
  sortBy: "severity", // Default severity sorting
};

const SEVERITY_RANK: Record<SeverityLevel, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  info: 0,
};

export default function AlertsPage() {
  const { t } = useLanguageStore();
  const userLocation = useUserLocation();
  const [dataScope, setDataScope] = React.useState<"india" | "world">("india");

  const {
    alerts,
    connectionStatus,
    isLoading,
    isRefreshing,
    error,
    ingestionInfo,
    refresh,
  } = useLiveAlerts();

  const [filters, setFilters] = React.useState<AlertFilterValues>(INITIAL_FILTERS);
  const [selectedMergeIds, setSelectedMergeIds] = React.useState<string[]>([]);
  const [isMergeModalOpen, setIsMergeModalOpen] = React.useState(false);
  const [isSelectionMode, setIsSelectionMode] = React.useState(false);
  const [isMerging, setIsMerging] = React.useState(false);

  // India vs World classification
  const isIndiaAlert = (a: DetailedAlert) => {
    const s = (a?.state || "").toLowerCase();
    const d = (a?.district || "").toLowerCase();
    const isGlobal =
      s.includes("satellite target") ||
      s.includes("global sector") ||
      s.includes("international") ||
      s.includes("mid-atlantic") ||
      d.includes("global sector");
    return !isGlobal;
  };

  const safeAlerts = React.useMemo(
    () => (Array.isArray(alerts) ? alerts.filter(Boolean) : []),
    [alerts],
  );

  // Filter & Sort Logic
  const filteredAlerts = React.useMemo(() => {
    const result = safeAlerts.filter((a) => {
      // 1. Scope filter (India by default)
      if (dataScope === "india" && !isIndiaAlert(a)) {
        return false;
      }

      // Search
      const q = (filters.search || "").trim().toLowerCase();
      if (
        q &&
        !(a?.title || "").toLowerCase().includes(q) &&
        !(a?.state || "").toLowerCase().includes(q) &&
        !(a?.district || "").toLowerCase().includes(q) &&
        !(a?.issuedBy || "").toLowerCase().includes(q) &&
        !(a?.id || "").toLowerCase().includes(q)
      ) {
        return false;
      }

      // Severity
      if (filters.severity !== "all" && a?.severity !== filters.severity) return false;

      // Hazard
      if (filters.hazardType !== "all" && a?.hazardType !== filters.hazardType) return false;

      // Source Provenance
      if (filters.source !== "all" && a?.source !== filters.source) return false;

      // State
      if (filters.state !== "all" && (a?.state || "").toLowerCase() !== (filters.state || "").toLowerCase()) return false;

      // Status
      if (filters.status !== "all" && (a?.status || "").toLowerCase() !== (filters.status || "").toLowerCase()) return false;

      // Min Confidence
      if ((a?.confidenceScore ?? 0) < filters.minConfidence) return false;

      // Timeframe
      if (filters.timeframe !== "all") {
        const now = Date.now();
        const alertTime = new Date(a?.updatedAt || a?.issuedAt || now).getTime();
        if (!isNaN(alertTime)) {
          const diffHours = (now - alertTime) / (1000 * 60 * 60);
          if (filters.timeframe === "1h" && diffHours > 1) return false;
          if (filters.timeframe === "6h" && diffHours > 6) return false;
          if (filters.timeframe === "24h" && diffHours > 24) return false;
          if (filters.timeframe === "7d" && diffHours > 24 * 7) return false;
        }
      }

      return true;
    });

    // 2. Sorting
    return result.sort((a, b) => {
      if (filters.sortBy === "severity") {
        const sevDiff = (SEVERITY_RANK[b?.severity] ?? 0) - (SEVERITY_RANK[a?.severity] ?? 0);
        if (sevDiff !== 0) return sevDiff;

        if (userLocation.coords && a?.coordinates?.lat && b?.coordinates?.lat) {
          const distA = calculateHaversineKm(
            userLocation.coords.latitude,
            userLocation.coords.longitude,
            a.coordinates.lat,
            a.coordinates.lng ?? 0
          );
          const distB = calculateHaversineKm(
            userLocation.coords.latitude,
            userLocation.coords.longitude,
            b.coordinates.lat,
            b.coordinates.lng ?? 0
          );
          if (Math.abs(distA - distB) > 5) return distA - distB;
        }

        return new Date(b?.updatedAt || b?.issuedAt || 0).getTime() - new Date(a?.updatedAt || a?.issuedAt || 0).getTime();
      }

      if (filters.sortBy === "newest") {
        return new Date(b?.updatedAt || b?.issuedAt || 0).getTime() - new Date(a?.updatedAt || a?.issuedAt || 0).getTime();
      }
      if (filters.sortBy === "oldest") {
        return new Date(a?.updatedAt || a?.issuedAt || 0).getTime() - new Date(b?.updatedAt || b?.issuedAt || 0).getTime();
      }
      if (filters.sortBy === "confidence") {
        return (b?.confidenceScore ?? 0) - (a?.confidenceScore ?? 0);
      }
      if (filters.sortBy === "population") {
        return (b?.affectedPopulationRaw ?? 0) - (a?.affectedPopulationRaw ?? 0);
      }
      return 0;
    });
  }, [safeAlerts, filters, dataScope, userLocation.coords]);

  const indianAlertsCount = React.useMemo(() => safeAlerts.filter(isIndiaAlert).length, [safeAlerts]);

  // Handlers
  const handleToggleMergeSelect = (id: string) => {
    setSelectedMergeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleConfirmMerge = async (mergedTitle: string, selectedIds: string[]) => {
    if (selectedIds.length < 2) {
      toast.error("Merge Validation Failed", {
        description: "At least 2 alerts must be selected to merge.",
      });
      return;
    }

    const uniqueIds = Array.from(new Set(selectedIds));
    if (uniqueIds.length !== selectedIds.length) {
      toast.error("Merge Validation Failed", {
        description: "Duplicate alert IDs selected.",
      });
      return;
    }

    if (!mergedTitle || mergedTitle.trim().length < 3) {
      toast.error("Merge Validation Failed", {
        description: "Please provide a valid merged event title (at least 3 characters).",
      });
      return;
    }

    if (isMerging) return;
    setIsMerging(true);

    try {
      toast.error("Merge Endpoint Unavailable", {
        description:
          "Backend merge persistence is currently disabled on the central ingestion bus.",
      });
    } finally {
      setIsMerging(false);
    }
  };

  const selectedMergeAlerts = safeAlerts.filter((a) => a?.id && selectedMergeIds.includes(a.id));

  return (
    <div className="rakshak-alerts-page relative overflow-hidden space-y-6 pb-12">
      {/* =========================================================================
          ALERTS PAGE: FUTURISTIC CYBER GRID & AMBIENT LIGHT BLOBS
         ========================================================================= */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
        {/* Futuristic Cyber Mesh Grid */}
        <div className="futuristic-cyber-grid" />

        {/* Blob 1: Honey Garlic #85431E */}
        <div className="alerts-blob-1 absolute -top-24 left-[6%] h-[520px] w-[520px] rounded-full bg-[#85431E] opacity-20 blur-[130px]" />
        
        {/* Blob 2: Whiskey Sour #D39858 */}
        <div className="alerts-blob-2 absolute top-[35%] right-[5%] h-[480px] w-[480px] rounded-full bg-[#D39858] opacity-15 blur-[140px]" />
        
        {/* Blob 3: Deep Bronze #34150F */}
        <div className="alerts-blob-3 absolute -bottom-20 left-[28%] h-[580px] w-[580px] rounded-full bg-[#34150F] opacity-25 blur-[160px]" />
      </div>

      <div className="relative z-10 space-y-6">
        {/* 1. Top Apple Liquid Glass Main Navbar */}
        <AppleLiquidAlertsNav
          connectionStatus={connectionStatus}
          dataScope={dataScope}
          onScopeChange={setDataScope}
          onRefresh={refresh}
          isRefreshing={isRefreshing || isLoading}
          isSelectionMode={isSelectionMode}
          onToggleSelectionMode={() => {
            setIsSelectionMode(!isSelectionMode);
            if (isSelectionMode) setSelectedMergeIds([]);
          }}
          selectedMergeCount={selectedMergeIds.length}
          onOpenMergeModal={() => setIsMergeModalOpen(true)}
        />

        {/* 2. NATIONAL EMERGENCY ALERT Header */}
        <div className="rakshak-gold-alert-card relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl p-5 sm:p-6 shadow-xl border border-[#85431E]/40 overflow-hidden">
          <div className="relative z-10 flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#2E120D] border border-[#85431E]/50 text-[#D39858] shadow-md">
              <Bell className="h-6 w-6 text-[#D39858] alert-bell-animated" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-black tracking-tight text-[#111111] sm:text-2xl">
                  {t.nationalEmergencyAlert || "NATIONAL EMERGENCY ALERT"}
                </h1>
                <span className="rounded-full bg-[#14532D] px-2.5 py-0.5 text-[10px] font-bold text-white border border-[#166534] shadow-xs">
                  {t.indiaPriority || "INDIA PRIORITY"}
                </span>

                {/* Real-time WebSocket Stream Status Badge */}
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold border shadow-xs ${
                    connectionStatus === "CONNECTED"
                      ? "bg-[#14532D] text-white border-[#166534]"
                      : connectionStatus === "CONNECTING"
                      ? "bg-amber-500 text-black border-amber-600"
                      : connectionStatus === "ERROR"
                      ? "bg-[#7F1D1D] text-white border-[#991B1B]"
                      : "bg-[#2E120D] text-white border-[#85431E]/50"
                  }`}
                >
                  {connectionStatus === "CONNECTED" && <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />}
                  {connectionStatus === "CONNECTING" && <span className="h-1.5 w-1.5 rounded-full bg-black animate-ping" />}
                  {connectionStatus === "ERROR" && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  {connectionStatus === "DISCONNECTED" && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  <span className="font-bold">LIVE STREAM: {connectionStatus}</span>
                </span>
              </div>
              <p className="text-xs text-[#2E120D] font-bold mt-1">
                Strictly prioritized: <strong className="text-[#7F1D1D] font-black">{t.critical || "CRITICAL"}</strong> → <strong className="text-[#9A3412] font-black">{t.high || "HIGH"}</strong> → <strong className="text-[#85431E] font-black">{t.moderate || "MODERATE"}</strong> → <strong className="text-[#14532D] font-black">{t.low || "LOW"}</strong> • Real-time telemetry deduplicated across IMD, CWC, NCS & NASA
              </p>
            </div>
          </div>

          {/* Action Controls */}
          <div className="relative z-10 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isLoading || isRefreshing}
              onClick={refresh}
              className="rakshak-action-btn gap-2 font-bold !bg-[#2E120D] !text-white hover:!bg-[#111111] !border-[#85431E]/50 shadow-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#D39858] ${isRefreshing ? "animate-spin" : ""}`} />
              <span>{isRefreshing ? (t.sync || "Refreshing…") : (t.sync || "Refresh")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsSelectionMode(!isSelectionMode);
                if (isSelectionMode) setSelectedMergeIds([]);
              }}
              className={`rakshak-action-btn gap-2 font-bold !bg-[#111111] !text-white hover:!bg-black !border-black/40 shadow-xs ${
                isSelectionMode ? "!bg-[#85431E] !border-[#D39858]" : ""
              }`}
            >
              <CheckSquare className="h-3.5 w-3.5 text-[#D39858]" />
              <span>{isSelectionMode ? (t.cancelSelect || "Cancel Select") : (t.mergeMode || "Merge Mode")}</span>
            </button>

            {isSelectionMode && (
              <button
                type="button"
                disabled={selectedMergeIds.length < 2}
                onClick={() => setIsMergeModalOpen(true)}
                className="rakshak-action-btn !bg-[#85431E] !border-[#D39858]/50 !text-white gap-2 font-bold disabled:opacity-50 shadow-xs"
              >
                <Layers className="h-3.5 w-3.5 text-[#D39858]" />
                <span>Merge Selected ({selectedMergeIds.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* 3. CURRENT PRIORITY Section (Scope Switcher) */}
        <div className="rakshak-gold-alert-card relative flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3 px-4 shadow-sm border border-[#85431E]/40 overflow-hidden">
          <div className="relative z-10 flex items-center gap-2">
            <Flag className="h-4 w-4 text-[#85431E] alert-flag-animated" />
            <span className="text-xs font-black text-[#111111]">
              {t.currentPriority || "CURRENT PRIORITY"}:
            </span>
            <span className="text-xs font-black text-[#14532D]">
              {dataScope === "india" ? (t.indiaFirst || "🇮🇳 INDIA ONLY (Default)") : (t.globalFeed || "🌍 WORLDWIDE EVENTS (Secondary)")}
            </span>
          </div>

          <div className="relative z-10 flex items-center gap-1.5 rounded-full border border-[#85431E]/50 bg-[#2E120D] p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setDataScope("india")}
              className={`rakshak-nav-btn px-3.5 py-1 text-xs font-black transition-all ${
                dataScope === "india"
                  ? "bg-gradient-to-r from-[#E8C89A] via-[#D39858] to-[#BA7B3C] !text-[#111111] font-black shadow-md border border-[#85431E]/50"
                  : "!text-[#F5E6D3] hover:!text-white font-bold"
              }`}
            >
              <span>{t.indiaFirst || "🇮🇳 India Alerts"}</span>
            </button>
            <button
              type="button"
              onClick={() => setDataScope("world")}
              className={`rakshak-nav-btn px-3.5 py-1 text-xs font-black transition-all ${
                dataScope === "world"
                  ? "bg-gradient-to-r from-[#E8C89A] via-[#D39858] to-[#BA7B3C] !text-[#111111] font-black shadow-md border border-[#85431E]/50"
                  : "!text-[#F5E6D3] hover:!text-white font-bold"
              }`}
            >
              <Globe className="h-3.5 w-3.5 mr-1" />
              <span>{t.globalFeed || "World Alerts"}</span>
            </button>
          </div>
        </div>

        {/* Live Telemetry Health Status Panel */}
        <DataSourceStatusPanel />

        {/* Optional Location Permission Banner */}
        <LocationPermissionCard location={userLocation} />

        {/* Verified Events Count Indicator */}
        {dataScope === "india" && indianAlertsCount > 0 && indianAlertsCount < 5 && (
          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-3.5 px-4 text-xs font-bold text-foreground flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              Only {indianAlertsCount} verified active Indian events currently available in national monitoring grid.
            </span>
            <span className="text-[11px] text-muted-foreground font-mono">Zero synthetic filler cards</span>
          </div>
        )}

        {/* Filter Bar */}
        <AlertFilters
          filters={filters}
          onChange={setFilters}
          onClearAll={() => setFilters(INITIAL_FILTERS)}
          totalResults={filteredAlerts.length}
        />

        {/* Alert Feed Grid */}
        {isLoading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 rounded-3xl border border-border/80 liquid-glass p-8 text-center shadow-xl">
            <HourglassLoader
              size="md"
              message="Connecting to live disaster telemetry stream..."
              submessage="Ingesting USGS, NASA, GDACS & Open-Meteo feeds via FastAPI"
            />
          </div>
        ) : error ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-3xl border border-destructive/30 bg-destructive/5 liquid-glass p-8 text-center shadow-xl">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <p className="text-sm font-bold text-foreground">{error}</p>
            <Button size="sm" onClick={refresh} className="gap-2 rounded-xl font-bold">
              <RefreshCw className="h-4 w-4" />
              Retry Connection
            </Button>
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border/80 liquid-glass p-12 text-center shadow-xl">
            <p className="text-sm font-bold text-foreground">
              {dataScope === "india"
                ? "No active verified Indian emergency alerts matching filters"
                : "No active global alerts matching filters"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground font-medium">
              Try adjusting your search criteria or resetting filters.
            </p>
            <Button variant="outline" size="sm" onClick={() => setFilters(INITIAL_FILTERS)} className="mt-4 rounded-xl font-bold">
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
            {filteredAlerts.map((alert, idx) => (
              <div
                key={alert.id}
                className="alert-stagger-card"
                style={{ animationDelay: `${idx * 40}ms` }}
              >
                <AlertCard
                  alert={alert}
                  showMergeCheckbox={isSelectionMode}
                  selectedForMerge={selectedMergeIds.includes(alert.id)}
                  onToggleMergeSelect={handleToggleMergeSelect}
                  userCoords={userLocation.coords}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Merging Modal */}
      <AlertMergeModal
        open={isMergeModalOpen}
        onOpenChange={setIsMergeModalOpen}
        selectedAlerts={selectedMergeAlerts}
        onConfirmMerge={handleConfirmMerge}
        isMerging={isMerging}
      />
    </div>
  );
}
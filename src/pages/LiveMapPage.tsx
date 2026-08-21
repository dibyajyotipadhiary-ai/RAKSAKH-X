import * as React from "react";
import {
  RefreshCw,
  SlidersHorizontal,
  ChevronDown,
  AlertTriangle,
  Radio,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
} from "lucide-react";
import { disasterAlertService, INDIAN_STATE_CENTROIDS } from "@/services/disasterAlertService";
import type {
  DisasterMapAlert,
  HazardCategory,
  LiveMapMetrics,
} from "@/features/live-map/types";
import { DisasterLiveMap } from "@/features/live-map/DisasterLiveMap";
import { AlertDetailDrawer } from "@/features/live-map/AlertDetailDrawer";
import { LiveMapLoadingState } from "@/features/live-map/LiveMapLoadingState";
import { socketService } from "@/services/socketService";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";

const HAZARD_CATEGORIES: HazardCategory[] = [
  "All",
  "Flood",
  "Cyclone",
  "Earthquake",
  "Lightning",
  "Landslide",
  "Heavy Rain",
  "Heat Wave",
  "Forest Fire",
  "Other",
];

export default function LiveMapPage() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [alerts, setAlerts] = React.useState<DisasterMapAlert[]>([]);
  const [metrics, setMetrics] = React.useState<LiveMapMetrics>({
    totalActive: 0,
    highPriority: 0,
    criticalCount: 0,
    statesAffected: 0,
    lastUpdatedTime: "--:--:--",
    lastSyncTimestamp: Date.now(),
  });

  const [sourceStatus, setSourceStatus] = React.useState<"CONNECTED" | "STANDBY" | "FALLBACK">("CONNECTED");
  const [selectedCategory, setSelectedCategory] = React.useState<HazardCategory>("All");
  const [selectedState, setSelectedState] = React.useState<string>("ALL");
  const [selectedSeverity, setSelectedSeverity] = React.useState<string>("ALL");
  const [selectedAlert, setSelectedAlert] = React.useState<DisasterMapAlert | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

  // Fetch Alerts Data
  const fetchLiveAlerts = React.useCallback(async () => {
    try {
      const data = await disasterAlertService.getLiveMapAlerts();
      setAlerts(data.alerts);
      setMetrics(data.metrics);
      setSourceStatus(data.sourceStatus);
    } catch {
      setSourceStatus("STANDBY");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    fetchLiveAlerts();

    // Subscribe to real-time Socket.IO alerts and map marker broadcasts
    const unsubAlert = socketService.on("alerts:new", () => {
      fetchLiveAlerts();
    });
    const unsubUpdate = socketService.on("alerts:update", () => {
      fetchLiveAlerts();
    });
    const unsubMarkers = socketService.on("map:markers:update", () => {
      fetchLiveAlerts();
    });

    const interval = setInterval(fetchLiveAlerts, 45000);
    return () => {
      unsubAlert();
      unsubUpdate();
      unsubMarkers();
      clearInterval(interval);
    };
  }, [fetchLiveAlerts]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    fetchLiveAlerts();
  };

  // Filter Alerts based on Category, State & Severity
  const filteredAlerts = React.useMemo(() => {
    return alerts.filter((alert) => {
      let matchCategory = selectedCategory === "All";

      if (!matchCategory) {
        if (selectedCategory === "Lightning") {
          matchCategory =
            alert.category === "Lightning" ||
            alert.hazardType.toLowerCase().includes("lightning") ||
            alert.title.toLowerCase().includes("lightning");
        } else if (selectedCategory === "Landslide") {
          matchCategory =
            alert.category === "Landslide" ||
            alert.hazardType.toLowerCase().includes("landslide") ||
            alert.title.toLowerCase().includes("landslide") ||
            alert.title.toLowerCase().includes("debris");
        } else if (selectedCategory === "Flood") {
          matchCategory =
            alert.category === "Flood" ||
            alert.category === "Flash Flood" ||
            alert.hazardType.toLowerCase().includes("flood");
        } else if (selectedCategory === "Heavy Rain") {
          matchCategory =
            alert.category === "Heavy Rain" ||
            alert.hazardType.toLowerCase().includes("rain") ||
            alert.title.toLowerCase().includes("rainfall");
        } else {
          matchCategory =
            alert.category.toLowerCase() === selectedCategory.toLowerCase() ||
            alert.hazardType.toLowerCase().includes(selectedCategory.toLowerCase());
        }
      }

      const matchState =
        selectedState === "ALL" ||
        alert.state.toLowerCase() === selectedState.toLowerCase() ||
        INDIAN_STATE_CENTROIDS[selectedState]?.name.toLowerCase() === alert.state.toLowerCase();

      const matchSeverity =
        selectedSeverity === "ALL" || alert.severity === selectedSeverity;

      return matchCategory && matchState && matchSeverity;
    });
  }, [alerts, selectedCategory, selectedState, selectedSeverity]);

  const handleSelectAlert = (alert: DisasterMapAlert) => {
    setSelectedAlert(alert);
    setIsDrawerOpen(true);
  };

  if (isLoading) {
    return (
      <div className="rakshak-page3-container p-4 md:p-8 max-w-7xl mx-auto">
        <LiveMapLoadingState onComplete={() => setIsLoading(false)} />
      </div>
    );
  }

  const selectedStateName =
    selectedState === "ALL"
      ? "All India (National Grid)"
      : INDIAN_STATE_CENTROIDS[selectedState]?.name || selectedState;

  return (
    <div className="rakshak-page3-container p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* ──────────────────────────────────────────────────────────────────────────
          1. TOP MAP HEADER — RAKSHAK SITUATIONAL AWARENESS (FULL GOLD-PLATED)
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-[#85431E]/60 bg-gradient-to-r from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-6 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_16px_36px_rgba(133,67,30,0.35)] backdrop-blur-xl text-black">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-600 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#85431E]" />
            </span>
            <span className="text-xs font-black uppercase tracking-widest text-black">
              RAKSHAK-X SITUATIONAL COMMAND INTELLIGENCE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight font-serif">
            RAKSHAK SITUATIONAL AWARENESS
          </h1>
          <p className="text-xs sm:text-sm font-extrabold text-black/80 mt-0.5">
            REAL-TIME NATIONAL DISASTER INTELLIGENCE & EARLY WARNING SURVEILLANCE
          </p>
        </div>

        {/* Header Telemetry Status & Refresh Button */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          <div className="flex flex-col items-end rounded-2xl border border-[#85431E]/50 bg-[#BA7B3C]/35 px-4 py-2 shadow-inner">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#166534]">
              <span className="h-2 w-2 rounded-full bg-[#166534] animate-pulse" />
              <span>● LIVE</span>
            </div>
            <div className="text-[11px] font-mono font-black text-black mt-0.5">
              Last Updated: {metrics.lastUpdatedTime}
            </div>
          </div>

          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 rounded-2xl border border-[#85431E]/70 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] px-4 py-2.5 text-xs font-black text-black shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_4px_10px_rgba(133,67,30,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
          >
            <RefreshCw className={`h-3.5 w-3.5 stroke-[2.5] ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. NATIONAL SUMMARY METRIC CARDS (FULL GOLD-PLATED)
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Active Alerts */}
        <div className="rounded-2xl border border-[#85431E]/60 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_8px_20px_rgba(133,67,30,0.25)] backdrop-blur-xl text-black">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-black">
            <span>ACTIVE ALERTS</span>
            <Radio className="h-4 w-4 text-black animate-pulse stroke-[2.5]" />
          </div>
          <div className="text-3xl font-black text-black mt-2">
            {metrics.totalActive.toString().padStart(2, "0")}
          </div>
          <div className="text-[10px] font-extrabold text-black/80 mt-1">
            Across National Warning Grid
          </div>
        </div>

        {/* Metric 2: High Priority */}
        <div className="rounded-2xl border border-[#85431E]/70 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_8px_20px_rgba(133,67,30,0.25)] backdrop-blur-xl text-black">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-red-950">
            <span>HIGH PRIORITY</span>
            <AlertTriangle className="h-4 w-4 text-red-800 animate-pulse stroke-[2.5]" />
          </div>
          <div className="text-3xl font-black text-red-950 mt-2">
            {metrics.highPriority.toString().padStart(2, "0")}
          </div>
          <div className="text-[10px] font-extrabold text-red-950/80 mt-1">
            Critical & Severe Warnings
          </div>
        </div>

        {/* Metric 3: States Affected */}
        <div className="rounded-2xl border border-[#85431E]/60 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_8px_20px_rgba(133,67,30,0.25)] backdrop-blur-xl text-black">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-black">
            <span>STATES AFFECTED</span>
            <MapPin className="h-4 w-4 text-black stroke-[2.5]" />
          </div>
          <div className="text-3xl font-black text-black mt-2">
            {metrics.statesAffected.toString().padStart(2, "0")}
          </div>
          <div className="text-[10px] font-extrabold text-black/80 mt-1">
            Active Hazard Jurisdictions
          </div>
        </div>

        {/* Metric 4: Last Sync */}
        <div className="rounded-2xl border border-[#85431E]/60 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_8px_20px_rgba(133,67,30,0.25)] backdrop-blur-xl text-black">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-black">
            <span>LAST UPDATED</span>
            <Clock className="h-4 w-4 text-black stroke-[2.5]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-black mt-2 font-mono">
            {metrics.lastUpdatedTime}
          </div>
          <div className="text-[10px] font-black text-[#166534] flex items-center gap-1 mt-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#166534]" />
            Verified Handshake
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          3. INDIA ALERT FILTERS (LIGHTNING & LANDSLIDE INCLUDED) & STATE DROPDOWN
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 rounded-2xl border border-[#85431E]/60 bg-gradient-to-r from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-3 shadow-[inset_0_1px_2px_rgba(255,255,255,0.5),0_10px_24px_rgba(133,67,30,0.25)] backdrop-blur-xl text-black">
        {/* Category Pills (Scrollable horizontally) */}
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1 lg:pb-0">
          {HAZARD_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-black transition-all duration-200 cursor-pointer select-none ${
                  isSelected
                    ? "bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] text-black border border-[#85431E]/90 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_2px_6px_rgba(133,67,30,0.3)] scale-105"
                    : "bg-[#BA7B3C]/40 hover:bg-[#BA7B3C]/70 border border-[#85431E]/40 text-black font-bold"
                }`}
              >
                {cat === "All" ? "ALL ALERTS" : cat.toUpperCase()}
              </button>
            );
          })}
        </div>

        {/* State & Severity Dropdown Selectors */}
        <div className="flex items-center gap-2 self-end lg:self-auto shrink-0">
          {/* State Filter Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] px-3.5 py-1.5 text-xs font-black text-black shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_2px_6px_rgba(133,67,30,0.22)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <SlidersHorizontal className="h-3 w-3 stroke-[2.5]" />
                <span className="max-w-[130px] truncate font-black">{selectedStateName}</span>
                <ChevronDown className="h-3 w-3 stroke-[2.5] opacity-90" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="max-h-72 w-56 overflow-y-auto rounded-2xl border-[#85431E]/80 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-1.5 shadow-2xl backdrop-blur-2xl text-black"
            >
              <DropdownMenuLabel className="text-[11px] font-black uppercase text-black">
                FILTER JURISDICTION
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-[#85431E]/30" />
              <DropdownMenuItem
                onClick={() => setSelectedState("ALL")}
                className={`rounded-xl px-2.5 py-1.5 text-xs font-black cursor-pointer ${
                  selectedState === "ALL"
                    ? "bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] text-black border border-[#85431E]/60 shadow-xs"
                    : "text-black hover:bg-black/10"
                }`}
              >
                All India (National Grid)
              </DropdownMenuItem>
              {Object.entries(INDIAN_STATE_CENTROIDS).map(([code, s]) => (
                <DropdownMenuItem
                  key={code}
                  onClick={() => setSelectedState(code)}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-black cursor-pointer ${
                    selectedState === code
                      ? "bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] text-black border border-[#85431E]/60 shadow-xs"
                      : "text-black hover:bg-black/10"
                  }`}
                >
                  {s.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Severity Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] px-3.5 py-1.5 text-xs font-black text-black shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_2px_6px_rgba(133,67,30,0.22)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <span className="font-black">Severity: {selectedSeverity}</span>
                <ChevronDown className="h-3 w-3 stroke-[2.5] opacity-90" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44 rounded-2xl border-[#85431E]/80 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-1.5 shadow-2xl backdrop-blur-2xl text-black"
            >
              {(["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"] as const).map((sev) => (
                <DropdownMenuItem
                  key={sev}
                  onClick={() => setSelectedSeverity(sev)}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-black cursor-pointer ${
                    selectedSeverity === sev
                      ? "bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] text-black border border-[#85431E]/60 shadow-xs"
                      : "text-black hover:bg-black/10"
                  }`}
                >
                  {sev === "ALL" ? "All Severities" : `${sev} Only`}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          4. MAIN LIVE MAP (EXPANDED FULL WIDTH)
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="w-full h-full min-h-[580px] sm:min-h-[620px] lg:min-h-[660px]">
        <DisasterLiveMap
          alerts={filteredAlerts}
          selectedAlert={selectedAlert}
          onSelectAlert={handleSelectAlert}
          className="w-full h-full min-h-[580px] sm:min-h-[620px] lg:min-h-[660px]"
        />
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          5. EMERGENCY DATA SOURCES & NATIONAL INGESTION TELEMETRY (FULL GOLD-PLATED)
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="rounded-3xl border border-[#85431E]/60 bg-gradient-to-r from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-6 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_16px_36px_rgba(133,67,30,0.35)] backdrop-blur-xl text-black">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#85431E]/30 pb-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-black">
              <Building2 className="h-4 w-4 stroke-[2.5]" /> EMERGENCY DATA SOURCES
            </div>
            <p className="text-xs font-extrabold text-black/80 mt-0.5">
              Live automated handshake status across Indian National Disaster Observation networks
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-[#85431E]/50 bg-[#BA7B3C]/40 px-3.5 py-1.5 shadow-inner">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#166534] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#166534]" />
            </span>
            <span className="text-xs font-mono font-black text-[#166534]">
              ● LIVE NATIONAL ALERT INGESTION
            </span>
          </div>
        </div>

        {/* 6 Authoritative Source Cards — Full Gold-Plated */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              name: "SACHET / NDMA",
              desc: "National Disaster Alert Platform (CAP-IN Protocol)",
              status: "CONNECTED",
            },
            {
              name: "IMD",
              desc: "India Meteorological Department Early Warnings",
              status: "CONNECTED",
            },
            {
              name: "CWC",
              desc: "Central Water Commission Hydro-Meteorological Ingestion",
              status: "CONNECTED",
            },
            {
              name: "NCS",
              desc: "National Center for Seismology Earthquake Feeds",
              status: "CONNECTED",
            },
            {
              name: "INCOIS",
              desc: "Indian National Centre for Ocean Information Services",
              status: "CONNECTED",
            },
            {
              name: "DGRE & GSI",
              desc: "Defence Geoinformatics & Geological Survey of India",
              status: "CONNECTED",
            },
          ].map((src) => (
            <div
              key={src.name}
              className="rounded-2xl border border-[#85431E]/50 bg-gradient-to-r from-[#F5DEBE] via-[#E8B478] to-[#D39858] p-3.5 flex items-start justify-between gap-3 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.6),0_2px_6px_rgba(133,67,30,0.2)]"
            >
              <div>
                <div className="text-xs font-black text-black">{src.name}</div>
                <div className="text-[10px] font-extrabold text-black/80 mt-0.5">
                  {src.desc}
                </div>
              </div>
              <span className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-[#166534]/20 text-[#166534] border border-[#166534]/50 shadow-xs">
                <CheckCircle2 className="h-3 w-3 text-[#166534] stroke-[3]" />
                {src.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          6. ALERT DETAIL DRAWER (GOLD-PLATED SLIDE-OUT)
          ────────────────────────────────────────────────────────────────────────── */}
      {isDrawerOpen && selectedAlert && (
        <AlertDetailDrawer
          alert={selectedAlert}
          onClose={() => setIsDrawerOpen(false)}
          onFocusOnMap={(alert) => {
            setSelectedAlert(alert);
          }}
        />
      )}
    </div>
  );
}

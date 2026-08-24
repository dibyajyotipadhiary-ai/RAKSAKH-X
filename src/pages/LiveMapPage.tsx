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
  ShieldAlert,
  ExternalLink,
  Sun,
  Waves,
  Activity,
  Flame,
  PhoneCall,
  HeartPulse,
  Siren,
  Stethoscope,
  Ambulance,
  Check,
  Filter,
  Plus,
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
import { PersonalizedActiveRiskSection } from "@/features/live-map/PersonalizedActiveRiskSection";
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
  "Weather",
  "Flood",
  "Cyclone",
  "Thunderstorm",
  "Lightning",
  "Heavy Rain",
  "Earthquake",
  "Forest Fire",
  "Landslide",
  "Heat Wave",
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
  const [selectedDistrict, setSelectedDistrict] = React.useState<string>("ALL");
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

    const interval = setInterval(fetchLiveAlerts, 40000);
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

  // State selection change handler with district reset
  const handleStateChange = (stateCode: string) => {
    setSelectedState(stateCode);
    setSelectedDistrict("ALL");

    if (stateCode !== "ALL" && INDIAN_STATE_CENTROIDS[stateCode]) {
      const centroid = INDIAN_STATE_CENTROIDS[stateCode];
      const matchingAlert = alerts.find(
        (a) =>
          a.state.toLowerCase() === centroid.name.toLowerCase() ||
          a.state.toLowerCase().includes(stateCode.toLowerCase())
      );
      if (matchingAlert) {
        setSelectedAlert(matchingAlert);
      }
    }
  };

  // Available districts for current selected state
  const availableDistricts = React.useMemo(() => {
    if (selectedState === "ALL" || !INDIAN_STATE_CENTROIDS[selectedState]) {
      return [];
    }
    return INDIAN_STATE_CENTROIDS[selectedState].districts || [];
  }, [selectedState]);

  // Filter Alerts based on Category, State, District & Severity
  const filteredAlerts = React.useMemo(() => {
    return alerts.filter((alert) => {
      let matchCategory = selectedCategory === "All";

      if (!matchCategory) {
        const catLower = selectedCategory.toLowerCase();
        const alertCatLower = alert.category.toLowerCase();
        const hazardLower = alert.hazardType.toLowerCase();
        const titleLower = alert.title.toLowerCase();

        if (catLower === "weather") {
          matchCategory =
            alertCatLower.includes("weather") ||
            alertCatLower.includes("rain") ||
            alertCatLower.includes("thunder") ||
            alertCatLower.includes("heat") ||
            alertCatLower.includes("cyclone");
        } else if (catLower === "lightning") {
          matchCategory =
            alertCatLower.includes("lightning") ||
            hazardLower.includes("lightning") ||
            titleLower.includes("lightning");
        } else if (catLower === "landslide") {
          matchCategory =
            alertCatLower.includes("landslide") ||
            hazardLower.includes("landslide") ||
            titleLower.includes("landslide") ||
            titleLower.includes("debris");
        } else if (catLower === "flood") {
          matchCategory =
            alertCatLower.includes("flood") ||
            hazardLower.includes("flood") ||
            hazardLower.includes("river");
        } else if (catLower === "heavy rain") {
          matchCategory =
            alertCatLower.includes("rain") ||
            hazardLower.includes("rain") ||
            titleLower.includes("rainfall");
        } else if (catLower === "heat wave") {
          matchCategory =
            alertCatLower.includes("heat") ||
            hazardLower.includes("heat") ||
            titleLower.includes("heat wave");
        } else {
          matchCategory =
            alertCatLower.includes(catLower) ||
            hazardLower.includes(catLower) ||
            titleLower.includes(catLower);
        }
      }

      const matchState =
        selectedState === "ALL" ||
        alert.state.toLowerCase() === selectedState.toLowerCase() ||
        INDIAN_STATE_CENTROIDS[selectedState]?.name.toLowerCase() === alert.state.toLowerCase();

      const matchDistrict =
        selectedDistrict === "ALL" ||
        (alert.district && alert.district.toLowerCase().includes(selectedDistrict.toLowerCase())) ||
        alert.locationName.toLowerCase().includes(selectedDistrict.toLowerCase());

      const matchSeverity =
        selectedSeverity === "ALL" ||
        alert.severity === selectedSeverity ||
        (selectedSeverity === "MEDIUM" && alert.severity === "MEDIUM");

      return matchCategory && matchState && matchDistrict && matchSeverity;
    });
  }, [alerts, selectedCategory, selectedState, selectedDistrict, selectedSeverity]);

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
    <div
      className="rakshak-page3-container p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-5 select-none text-black"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* ──────────────────────────────────────────────────────────────────────────
          1. TOP MAP HEADER — SACHET NATIONAL DISASTER COMMAND GRID
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-6 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black">
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-60" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-black" />
              </span>
              <span className="text-xs font-black uppercase tracking-widest text-black">
                SACHET • NATIONAL DISASTER ALERT PORTAL INTEGRATION
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight uppercase">
              RAKSHAK SITUATIONAL AWARENESS
            </h1>
            <p className="text-xs sm:text-sm font-black text-black/90 mt-0.5">
              UNIFIED MULTI-HAZARD GEOSPATIAL INTELLIGENCE & OFFICIAL CAP-IN FEED
            </p>
          </div>

          {/* Header Telemetry Status & Refresh Button */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className="flex flex-col items-end rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 px-4 py-2 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-xs font-black text-black">
                <span className="h-2 w-2 rounded-full bg-black animate-pulse" />
                <span>● SACHET CAP LIVE</span>
              </div>
              <div className="text-[11px] font-mono font-black text-black mt-0.5">
                Synced: {metrics.lastUpdatedTime}
              </div>
            </div>

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 rounded-2xl border border-black/30 bg-black text-[#E8C89A] px-4 py-2.5 text-xs font-black shadow-xs hover:bg-black/90 active:scale-95 transition-all cursor-pointer select-none"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#E8C89A] ${isRefreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. NATIONAL SUMMARY METRIC CARDS (Whisky Sour Golden Glass)
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Active Alerts */}
        <div className="relative overflow-hidden rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md text-black">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-black">
            <span>ACTIVE ALERTS</span>
            <Radio className="h-4 w-4 text-black animate-pulse stroke-[2.5]" />
          </div>
          <div className="text-3xl font-black text-black mt-2 font-mono">
            {metrics.totalActive.toString().padStart(2, "0")}
          </div>
          <div className="text-[10px] font-black text-black/85 mt-1">
            Across National Warning Grid
          </div>
        </div>

        {/* Metric 2: High Priority */}
        <div className="relative overflow-hidden rounded-2xl border border-[#8A2B18]/60 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/40 to-[#8A2B18]/25 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md text-black">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-black">
            <span>HIGH PRIORITY</span>
            <AlertTriangle className="h-4 w-4 text-[#7A1F10] animate-pulse stroke-[2.5]" />
          </div>
          <div className="text-3xl font-black text-black mt-2 font-mono">
            {metrics.highPriority.toString().padStart(2, "0")}
          </div>
          <div className="text-[10px] font-black text-black/85 mt-1">
            Critical & Severe Warnings
          </div>
        </div>

        {/* Metric 3: States Affected */}
        <div className="relative overflow-hidden rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md text-black">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-black">
            <span>STATES AFFECTED</span>
            <MapPin className="h-4 w-4 text-black stroke-[2.5]" />
          </div>
          <div className="text-3xl font-black text-black mt-2 font-mono">
            {metrics.statesAffected.toString().padStart(2, "0")}
          </div>
          <div className="text-[10px] font-black text-black/85 mt-1">
            Active Hazard Jurisdictions
          </div>
        </div>

        {/* Metric 4: Last Sync */}
        <div className="relative overflow-hidden rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md text-black">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-black">
            <span>LAST SYNCHRONIZED</span>
            <Clock className="h-4 w-4 text-black stroke-[2.5]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-black mt-2 font-mono">
            {metrics.lastUpdatedTime}
          </div>
          <div className="text-[10px] font-black text-black flex items-center gap-1 mt-1">
            <span className="h-1.5 w-1.5 rounded-full bg-black" />
            Verified Handshake
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          3. COMPACT ALERT FILTER CONTROL & DRILLDOWN (MINIMIZED)
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3 shadow-[0_8px_25px_rgba(133,67,30,0.18),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black">
        <div className="pointer-events-none absolute inset-0 rounded-2xl border border-white/40 opacity-70" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
          {/* Primary Compact Filter Control: [ ALL ALERTS + ] */}
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-xl border border-black/30 bg-black text-[#E8C89A] px-4 py-2 text-xs font-black shadow-md hover:bg-black/90 active:scale-95 transition-all cursor-pointer select-none"
                >
                  <Filter className="h-3.5 w-3.5 text-[#E8C89A] stroke-[2.5]" />
                  <span className="uppercase tracking-wide font-black">
                    {selectedCategory === "All" ? "ALL ALERTS" : selectedCategory.toUpperCase()}
                  </span>
                  <Plus className="h-3.5 w-3.5 text-[#E8C89A] stroke-[3]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="max-h-80 w-60 overflow-y-auto rounded-2xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 shadow-2xl text-black backdrop-blur-md z-50 space-y-1"
              >
                <DropdownMenuLabel className="text-[11px] font-black uppercase text-black px-2 py-1">
                  HAZARD CATEGORIES
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-black/20 my-1" />
                {HAZARD_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <DropdownMenuItem
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-black cursor-pointer transition-all ${
                        isSelected
                          ? "bg-black text-[#E8C89A] shadow-xs"
                          : "text-black hover:bg-black/12"
                      }`}
                    >
                      <span>{cat === "All" ? "ALL ALERTS" : cat.toUpperCase()}</span>
                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            {selectedCategory !== "All" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className="text-[11px] font-black text-black/80 hover:text-black underline underline-offset-2 cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>

          {/* State, District & Severity Dropdown Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            {/* State Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3.5 py-2 text-xs font-black text-black shadow-xs hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                >
                  <SlidersHorizontal className="h-3 w-3 stroke-[2.5]" />
                  <span className="max-w-[130px] truncate font-black">{selectedStateName}</span>
                  <ChevronDown className="h-3 w-3 stroke-[2.5] opacity-90" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="max-h-72 w-56 overflow-y-auto rounded-2xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-1.5 shadow-2xl text-black backdrop-blur-md"
              >
                <DropdownMenuLabel className="text-[11px] font-black uppercase text-black">
                  SELECT STATE
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-black/20" />
                <DropdownMenuItem
                  onClick={() => handleStateChange("ALL")}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-black cursor-pointer ${
                    selectedState === "ALL"
                      ? "bg-black text-[#E8C89A] shadow-xs"
                      : "text-black hover:bg-black/10"
                  }`}
                >
                  All India (National Grid)
                </DropdownMenuItem>
                {Object.entries(INDIAN_STATE_CENTROIDS).map(([code, s]) => (
                  <DropdownMenuItem
                    key={code}
                    onClick={() => handleStateChange(code)}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-black cursor-pointer ${
                      selectedState === code
                        ? "bg-black text-[#E8C89A] shadow-xs"
                        : "text-black hover:bg-black/10"
                    }`}
                  >
                    {s.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* District Filter Dropdown (Enabled if State is selected) */}
            {selectedState !== "ALL" && availableDistricts.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3.5 py-2 text-xs font-black text-black shadow-xs hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                  >
                    <MapPin className="h-3 w-3 stroke-[2.5]" />
                    <span className="max-w-[110px] truncate font-black">
                      {selectedDistrict === "ALL" ? "All Districts" : selectedDistrict}
                    </span>
                    <ChevronDown className="h-3 w-3 stroke-[2.5] opacity-90" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="max-h-60 w-48 overflow-y-auto rounded-2xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-1.5 shadow-2xl text-black backdrop-blur-md"
                >
                  <DropdownMenuLabel className="text-[10px] font-black uppercase text-black">
                    SELECT DISTRICT
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-black/20" />
                  <DropdownMenuItem
                    onClick={() => setSelectedDistrict("ALL")}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-black cursor-pointer ${
                      selectedDistrict === "ALL"
                        ? "bg-black text-[#E8C89A] shadow-xs"
                        : "text-black hover:bg-black/10"
                    }`}
                  >
                    All Districts
                  </DropdownMenuItem>
                  {availableDistricts.map((d) => (
                    <DropdownMenuItem
                      key={d}
                      onClick={() => setSelectedDistrict(d)}
                      className={`rounded-xl px-2.5 py-1.5 text-xs font-black cursor-pointer ${
                        selectedDistrict === d
                          ? "bg-black text-[#E8C89A] shadow-xs"
                          : "text-black hover:bg-black/10"
                      }`}
                    >
                      {d}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Severity Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3.5 py-2 text-xs font-black text-black shadow-xs hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                >
                  <span className="font-black">Severity: {selectedSeverity}</span>
                  <ChevronDown className="h-3 w-3 stroke-[2.5] opacity-90" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-44 rounded-2xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-1.5 shadow-2xl text-black backdrop-blur-md"
              >
                {(["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"] as const).map((sev) => (
                  <DropdownMenuItem
                    key={sev}
                    onClick={() => setSelectedSeverity(sev)}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-black cursor-pointer ${
                      selectedSeverity === sev
                        ? "bg-black text-[#E8C89A] shadow-xs"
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
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          4. MAIN LIVE MAP (PERMANENT SATELLITE + ROAD & VECTOR ON)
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
          5. NEW: GEOGRAPHICAL THREAT & PERSONALIZED RISK SCORE
          ────────────────────────────────────────────────────────────────────────── */}
      <PersonalizedActiveRiskSection alerts={alerts} />

      {/* ──────────────────────────────────────────────────────────────────────────
          6. VERIFIED EMERGENCY DOCTOR / SOS & AUTHORITATIVE DATA SOURCES
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-6 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none">
        {/* Specular top highlight border overlay */}
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

        {/* Section Header: Doctor / Medical SOS */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/20 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs">
              <Stethoscope className="h-5 w-5 text-[#E8C89A] stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-widest text-black">
                  CRITICAL HEALTH & FIRST RESPONDER DISPATCH
                </span>
                <span className="text-black/60">•</span>
                <span className="text-[10px] font-mono font-black uppercase text-black bg-black/12 px-2 py-0.5 rounded-full border border-black/20">
                  24/7 ACTIVE
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black">
                VERIFIED EMERGENCY DOCTOR SOS
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/50 to-[#BA7B3C]/50 px-3.5 py-1.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-700 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-800" />
            </span>
            <span className="text-xs font-mono font-black text-black">
              TELE-MEDICINE TRAUMA PROTOCOL
            </span>
          </div>
        </div>

        {/* 3 Medical Emergency Facility Cards */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
          {/* Card 1: 108 Emergency Ambulance */}
          <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-[#E8C89A]">
                    <Ambulance className="h-4 w-4 text-[#E8C89A] stroke-[2.5]" />
                  </div>
                  <h4 className="text-xs font-black uppercase text-black">
                    108 EMERGENCY AMBULANCE
                  </h4>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-800 text-white shadow-2xs">
                  DISPATCH READY
                </span>
              </div>
              <p className="text-[11px] font-bold text-black/85">
                National Medical Emergency Response Service for critical trauma, cardiac & disaster transit.
              </p>
            </div>
            <a
              href="tel:108"
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] py-2 text-xs font-black text-black hover:brightness-105 active:scale-95 shadow-xs cursor-pointer"
            >
              <PhoneCall className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Call 108 Hotline</span>
            </a>
          </div>

          {/* Card 2: 112 Unified Emergency Dispatch */}
          <div className="rounded-2xl border border-[#8A2B18]/60 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/40 to-[#8A2B18]/25 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-700 text-white">
                    <Siren className="h-4 w-4 text-white stroke-[2.5]" />
                  </div>
                  <h4 className="text-xs font-black uppercase text-black">
                    112 UNIFIED COMMAND SOS
                  </h4>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-red-700 text-white shadow-2xs">
                  DIRECT LINE
                </span>
              </div>
              <p className="text-[11px] font-bold text-black/85">
                Unified multi-agency emergency helpline integrating Police, Fire, Ambulance & NDRF.
              </p>
            </div>
            <a
              href="tel:112"
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-[#8A2B18] bg-gradient-to-r from-red-700 via-red-600 to-rose-700 py-2 text-xs font-black text-white hover:brightness-105 active:scale-95 shadow-md shadow-red-700/30 cursor-pointer"
            >
              <PhoneCall className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Call 112 Emergency SOS</span>
            </a>
          </div>

          {/* Card 3: AIIMS Tele-Triage & Doctor Helpline */}
          <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-[#E8C89A]">
                    <HeartPulse className="h-4 w-4 text-[#E8C89A] stroke-[2.5]" />
                  </div>
                  <h4 className="text-xs font-black uppercase text-black">
                    TELE-TRIAGE & DOCTOR ADVICE
                  </h4>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-black/12 text-black border border-black/20 shadow-inner">
                  VERIFIED
                </span>
              </div>
              <p className="text-[11px] font-bold text-black/85">
                On-call trauma medical consultation and direct telemedicine routing for disaster victims.
              </p>
            </div>
            <a
              href="tel:1075"
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-black/30 bg-black text-[#E8C89A] py-2 text-xs font-black hover:bg-black/90 active:scale-95 shadow-xs cursor-pointer"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#E8C89A] stroke-[2.5]" />
              <span>Call 1075 National Health Line</span>
            </a>
          </div>
        </div>

        {/* 7 Authoritative Source Cards */}
        <div className="relative z-10 border-t border-black/20 pt-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-black mb-3">
            <Building2 className="h-4 w-4 stroke-[2.5]" />
            <span>VERIFIED EMERGENCY OBSERVATION & DATA SOURCES</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              {
                name: "SACHET / NDMA",
                desc: "National Disaster Alert Platform (CAP-IN Protocol)",
                url: "https://sachet.ndma.gov.in/",
                category: "Multi-Hazard Alerts",
                status: "LIVE / INGESTED",
              },
              {
                name: "IMD",
                desc: "India Meteorological Department (Synoptics & Radar)",
                url: "https://mausam.imd.gov.in/",
                category: "Weather & Cyclones",
                status: "LIVE",
              },
              {
                name: "CWC",
                desc: "Central Water Commission Hydro-Meteorological Grid",
                url: "http://cwc.gov.in/",
                category: "River Hydrographs",
                status: "LIVE",
              },
              {
                name: "NCS",
                desc: "National Center for Seismology Seismic Wave Networks",
                url: "https://seismo.gov.in/",
                category: "Seismic Telemetry",
                status: "LIVE",
              },
              {
                name: "INCOIS",
                desc: "Indian National Centre for Ocean Information Services",
                url: "https://incois.gov.in/",
                category: "Ocean & Tsunami",
                status: "LIVE",
              },
              {
                name: "FSI",
                desc: "Forest Survey of India (Van Agni Thermal Hotspots)",
                url: "https://fsi.nic.in/",
                category: "Thermal Hotspots",
                status: "LIVE",
              },
              {
                name: "DGRE & GSI",
                desc: "Defence Geoinformatics & Geological Survey of India",
                url: "https://sachet.ndma.gov.in/",
                category: "Landslides & Snow",
                status: "LIVE",
              },
            ].map((src) => (
              <a
                key={src.name}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 hover:brightness-105 p-3.5 flex items-start justify-between gap-3 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md transition-all cursor-pointer text-black"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-black">{src.name}</span>
                    <ExternalLink className="h-3 w-3 text-black/70" />
                  </div>
                  <div className="text-[10px] font-bold text-black/85 mt-0.5">
                    {src.desc}
                  </div>
                  <div className="text-[9px] font-mono font-bold text-black/70 mt-1">
                    Tag: {src.category}
                  </div>
                </div>
                <span className="shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black bg-black text-[#E8C89A] border border-black shadow-2xs">
                  <CheckCircle2 className="h-3 w-3 text-[#E8C89A] stroke-[3]" />
                  {src.status}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          7. ALERT DETAIL DRAWER (SLIDE-OUT INTEL)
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

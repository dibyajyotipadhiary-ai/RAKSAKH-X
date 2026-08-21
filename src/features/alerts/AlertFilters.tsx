import * as React from "react";
import { Filter, ArrowUpDown, X, Search, Sparkles, Check, ChevronDown, RotateCcw } from "lucide-react";
import { INDIAN_STATES } from "@/data/constants";
import { useLanguageStore } from "@/stores/languageStore";

export interface AlertFilterValues {
  search: string;
  severity: string;
  hazardType: string;
  source: string;
  state: string;
  status: string;
  minConfidence: number;
  timeframe: string;
  sortBy: "newest" | "oldest" | "severity" | "confidence" | "population";
}

interface AlertFiltersProps {
  filters: AlertFilterValues;
  onChange: (filters: AlertFilterValues) => void;
  onClearAll: () => void;
  totalResults: number;
}

export function AlertFilters({
  filters,
  onChange,
  onClearAll,
  totalResults,
}: AlertFiltersProps) {
  const { t } = useLanguageStore();
  const updateFilter = <K extends keyof AlertFilterValues>(key: K, val: AlertFilterValues[K]) => {
    onChange({ ...filters, [key]: val });
  };

  // Mouse-following Glare
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const [glarePos, setGlarePos] = React.useState({ x: 0, y: 0, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setGlarePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  // Spring Active Pill for Severity Tabs
  const severityTrackRef = React.useRef<HTMLDivElement | null>(null);
  const [pillStyle, setPillStyle] = React.useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const updateSeverityPill = React.useCallback(() => {
    if (!severityTrackRef.current) return;
    const activeBtn = severityTrackRef.current.querySelector<HTMLElement>(`[data-severity-id="${filters.severity}"]`);
    if (activeBtn) {
      const trackRect = severityTrackRef.current.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      setPillStyle({
        left: btnRect.left - trackRect.left,
        width: btnRect.width,
        opacity: 1,
      });
    }
  }, [filters.severity]);

  React.useEffect(() => {
    const timer = setTimeout(updateSeverityPill, 40);
    window.addEventListener("resize", updateSeverityPill);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateSeverityPill);
    };
  }, [updateSeverityPill]);

  const hasActive =
    filters.search !== "" ||
    filters.severity !== "all" ||
    filters.hazardType !== "all" ||
    filters.source !== "all" ||
    filters.state !== "all" ||
    filters.status !== "all" ||
    filters.minConfidence > 0 ||
    filters.timeframe !== "all";

  const getSeverityPillGlow = () => {
    if (filters.severity === "critical") return "from-red-600/40 to-rose-600/40 border border-red-400/50 shadow-[0_0_15px_rgba(239,68,68,0.4)]";
    if (filters.severity === "high") return "from-orange-600/40 to-amber-600/40 border border-orange-400/50 shadow-[0_0_15px_rgba(249,115,22,0.4)]";
    if (filters.severity === "medium") return "from-amber-600/40 to-yellow-600/40 border border-amber-400/50 shadow-[0_0_15px_rgba(245,158,11,0.4)]";
    if (filters.severity === "low") return "from-emerald-600/40 to-teal-600/40 border border-emerald-400/50 shadow-[0_0_15px_rgba(16,185,129,0.4)]";
    return "from-slate-700/50 to-slate-800/50 border border-white/20 shadow-[0_0_12px_rgba(255,255,255,0.15)]";
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="rakshak-gold-alert-card relative flex flex-col gap-4 rounded-3xl p-4.5 sm:p-5.5 overflow-hidden border border-[#85431E]/40 shadow-xl"
    >
      {/* 1. Mouse-following glare */}
      <div className="rakshak-mouse-glare" style={{ opacity: glarePos.opacity }}>
        <div
          className="rakshak-mouse-glare-spot"
          style={{
            left: `${glarePos.x}px`,
            top: `${glarePos.y}px`,
          }}
        />
      </div>

      {/* 2. Top Glass Shimmer highlight */}
      <div className="rakshak-glass-shimmer" />

      {/* Row 1: Search Bar + Sort & Result Telemetry */}
      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search Input */}
        <div className="relative flex-1 max-w-xl">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#D39858]" aria-hidden="true" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              placeholder="Search by disaster title, state, district, or agency (IMD, CWC, NCS)..."
              className="w-full h-10 rounded-2xl border border-[#85431E]/50 bg-[#2E120D] pl-10 pr-10 text-xs font-bold text-white placeholder:text-[#D9C4B2] shadow-inner focus:border-[#D39858] focus:outline-none focus:ring-2 focus:ring-[#85431E]/40 transition-all duration-300"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => updateFilter("search", "")}
                className="absolute right-3 rounded-full p-1 text-[#D9C4B2] hover:text-white transition-colors"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right side: Sort Dropdown & Found Counter */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-[#85431E]/40 bg-[#BA7B3C]/20 px-3 py-1.5 backdrop-blur-md">
            <ArrowUpDown className="h-3.5 w-3.5 text-[#85431E]" />
            <span className="text-[11px] font-bold text-[#111111]">Sort:</span>
            <select
              value={filters.sortBy}
              onChange={(e) => updateFilter("sortBy", e.target.value as AlertFilterValues["sortBy"])}
              className="bg-transparent text-xs font-black text-[#111111] focus:outline-none cursor-pointer"
              aria-label="Sort alerts"
            >
              <option value="severity" className="bg-[#2E120D] text-white">Highest Severity</option>
              <option value="newest" className="bg-[#2E120D] text-white">Newest First</option>
              <option value="oldest" className="bg-[#2E120D] text-white">Oldest First</option>
              <option value="confidence" className="bg-[#2E120D] text-white">Confidence Score</option>
              <option value="population" className="bg-[#2E120D] text-white">Population at Risk</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 rounded-2xl border border-[#166534] bg-[#14532D] px-3 py-1.5 text-xs font-black text-white shadow-xs">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            <span className="font-black tracking-tight">{totalResults}</span>
            <span className="text-[10px] font-bold text-white/90">{t.alerts || "ALERTS"}</span>
          </div>
        </div>
      </div>

      {/* Row 2: Apple-Style Spring Severity Tabs Track */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#85431E]/30 pt-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-black uppercase tracking-wider text-[#111111] hidden sm:inline">
            SEVERITY:
          </span>
          <div
            ref={severityTrackRef}
            className="rakshak-pill-track !p-1.5 !bg-[#2E120D] !border !border-[#85431E]/50 rounded-2xl shadow-xl flex items-center gap-1"
          >
            {/* Sliding Spring Active Pill */}
            <div
              className={`rakshak-active-pill bg-gradient-to-r ${getSeverityPillGlow()} shadow-lg`}
              style={{
                left: `${pillStyle.left}px`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
              }}
            />

            <button
              type="button"
              data-severity-id="all"
              onClick={() => updateFilter("severity", "all")}
              className={`rakshak-nav-btn !px-3.5 !py-1.5 text-xs font-bold transition-colors ${
                filters.severity === "all" ? "active text-white font-bold" : "text-[#D9C4B2] hover:text-white"
              }`}
            >
              {t.allAlerts || "All Alerts"}
            </button>

            <button
              type="button"
              data-severity-id="critical"
              onClick={() => updateFilter("severity", "critical")}
              className={`rakshak-nav-btn !px-3.5 !py-1.5 text-xs font-bold transition-colors ${
                filters.severity === "critical" ? "active text-white font-bold" : "text-[#D9C4B2] hover:text-white"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#EF4444] mr-1.5 shadow-[0_0_8px_#ef4444]" />
              <span className="text-[#EF4444] font-bold">{t.critical || "Critical"}</span>
            </button>

            <button
              type="button"
              data-severity-id="high"
              onClick={() => updateFilter("severity", "high")}
              className={`rakshak-nav-btn !px-3.5 !py-1.5 text-xs font-bold transition-colors ${
                filters.severity === "high" ? "active text-white font-bold" : "text-[#D9C4B2] hover:text-white"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#F97316] mr-1.5 shadow-[0_0_8px_#f97316]" />
              <span className="text-[#F97316] font-bold">{t.high || "High"}</span>
            </button>

            <button
              type="button"
              data-severity-id="medium"
              onClick={() => updateFilter("severity", "medium")}
              className={`rakshak-nav-btn !px-3.5 !py-1.5 text-xs font-bold transition-colors ${
                filters.severity === "medium" ? "active text-white font-bold" : "text-[#D9C4B2] hover:text-white"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#F59E0B] mr-1.5 shadow-[0_0_8px_#f59e0b]" />
              <span className="text-[#F59E0B] font-bold">{t.moderate || "Moderate"}</span>
            </button>

            <button
              type="button"
              data-severity-id="low"
              onClick={() => updateFilter("severity", "low")}
              className={`rakshak-nav-btn !px-3.5 !py-1.5 text-xs font-bold transition-colors ${
                filters.severity === "low" ? "active text-white font-bold" : "text-[#D9C4B2] hover:text-white"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#10B981] mr-1.5 shadow-[0_0_8px_#10b981]" />
              <span className="text-[#10B981] font-bold">{t.low || "Low"}</span>
            </button>
          </div>
        </div>

        {hasActive && (
          <button
            type="button"
            onClick={onClearAll}
            className="rakshak-action-btn gap-1.5 !bg-[#2E120D] !text-white !border-[#85431E]/50 hover:!bg-black font-bold shadow-xs"
          >
            <RotateCcw className="h-3 w-3 text-[#D39858]" />
            <span>Reset All Filters</span>
          </button>
        )}
      </div>

      {/* Row 3: Multi-Filter Glass Dropdown Selectors */}
      <div className="relative z-10 grid gap-2.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 pt-1">
        {/* Source Dropdown */}
        <div className="relative">
          <select
            value={filters.source}
            onChange={(e) => updateFilter("source", e.target.value)}
            className="w-full h-9 rounded-2xl border border-[#85431E]/50 bg-[#2E120D] px-3 text-xs font-bold text-[#F5E6D3] focus:border-[#D39858] focus:outline-none cursor-pointer transition-all shadow-sm"
            aria-label="Filter Provenance Source"
          >
            <option value="all" className="bg-[#2E120D] text-white">All Sources</option>
            <option value="usgs" className="bg-[#2E120D] text-white">USGS Seismic</option>
            <option value="nasa_eonet" className="bg-[#2E120D] text-white">NASA EONET</option>
            <option value="gdacs" className="bg-[#2E120D] text-white">UN GDACS</option>
            <option value="open_meteo" className="bg-[#2E120D] text-white">Open-Meteo</option>
            <option value="seed" className="bg-[#2E120D] text-white">Baseline Seed</option>
          </select>
        </div>

        {/* Hazard Dropdown */}
        <div className="relative">
          <select
            value={filters.hazardType}
            onChange={(e) => updateFilter("hazardType", e.target.value)}
            className="w-full h-9 rounded-2xl border border-[#85431E]/50 bg-[#2E120D] px-3 text-xs font-bold text-[#F5E6D3] focus:border-[#D39858] focus:outline-none cursor-pointer transition-all shadow-sm"
            aria-label="Filter Hazard Category"
          >
            <option value="all" className="bg-[#2E120D] text-white">All Hazards</option>
            <option value="cyclone" className="bg-[#2E120D] text-white">Cyclone / Storm</option>
            <option value="flood" className="bg-[#2E120D] text-white">Flood Inundation</option>
            <option value="earthquake" className="bg-[#2E120D] text-white">Earthquake</option>
            <option value="fire" className="bg-[#2E120D] text-white">Wildfire Hotspot</option>
            <option value="heatwave" className="bg-[#2E120D] text-white">Heatwave</option>
            <option value="landslide" className="bg-[#2E120D] text-white">Landslide / GLOF</option>
            <option value="tsunami" className="bg-[#2E120D] text-white">Tsunami</option>
          </select>
        </div>

        {/* State Dropdown */}
        <div className="relative">
          <select
            value={filters.state}
            onChange={(e) => updateFilter("state", e.target.value)}
            className="w-full h-9 rounded-2xl border border-[#85431E]/50 bg-[#2E120D] px-3 text-xs font-bold text-[#F5E6D3] focus:border-[#D39858] focus:outline-none cursor-pointer transition-all shadow-sm"
            aria-label="Filter State"
          >
            <option value="all" className="bg-[#2E120D] text-white">All States & Regions</option>
            {INDIAN_STATES.map((s) => (
              <option key={s.code} value={s.name} className="bg-[#2E120D] text-white">
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Dropdown */}
        <div className="relative">
          <select
            value={filters.status}
            onChange={(e) => updateFilter("status", e.target.value)}
            className="w-full h-9 rounded-2xl border border-[#85431E]/50 bg-[#2E120D] px-3 text-xs font-bold text-[#F5E6D3] focus:border-[#D39858] focus:outline-none cursor-pointer transition-all shadow-sm"
            aria-label="Filter Alert Status"
          >
            <option value="all" className="bg-[#2E120D] text-white">All Statuses</option>
            <option value="new" className="bg-[#2E120D] text-white">New</option>
            <option value="active" className="bg-[#2E120D] text-white">Active</option>
            <option value="updated" className="bg-[#2E120D] text-white">Updated</option>
            <option value="escalated" className="bg-[#2E120D] text-white">Escalated</option>
            <option value="resolved" className="bg-[#2E120D] text-white">Resolved</option>
            <option value="expired" className="bg-[#2E120D] text-white">Expired</option>
          </select>
        </div>

        {/* Confidence Threshold */}
        <div className="relative">
          <select
            value={filters.minConfidence}
            onChange={(e) => updateFilter("minConfidence", Number(e.target.value))}
            className="w-full h-9 rounded-2xl border border-[#85431E]/50 bg-[#2E120D] px-3 text-xs font-bold text-[#F5E6D3] focus:border-[#D39858] focus:outline-none cursor-pointer transition-all shadow-sm"
            aria-label="Filter Minimum Confidence"
          >
            <option value={0} className="bg-[#2E120D] text-white">Any Confidence</option>
            <option value={80} className="bg-[#2E120D] text-white">≥ 80% Confidence</option>
            <option value={90} className="bg-[#2E120D] text-white">≥ 90% Very High</option>
          </select>
        </div>

        {/* Timeframe */}
        <div className="relative">
          <select
            value={filters.timeframe}
            onChange={(e) => updateFilter("timeframe", e.target.value)}
            className="w-full h-9 rounded-2xl border border-[#85431E]/50 bg-[#2E120D] px-3 text-xs font-bold text-[#F5E6D3] focus:border-[#D39858] focus:outline-none cursor-pointer transition-all shadow-sm"
            aria-label="Filter Timeframe"
          >
            <option value="all" className="bg-[#2E120D] text-white">All Timeframes</option>
            <option value="1h" className="bg-[#2E120D] text-white">Past 1 Hour</option>
            <option value="6h" className="bg-[#2E120D] text-white">Past 6 Hours</option>
            <option value="24h" className="bg-[#2E120D] text-white">Past 24 Hours</option>
            <option value="7d" className="bg-[#2E120D] text-white">Past 7 Days</option>
          </select>
        </div>
      </div>
    </div>
  );
}


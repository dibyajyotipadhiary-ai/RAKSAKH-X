import * as React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Globe,
  RefreshCw,
  Download,
  ChevronDown,
  Check,
  SlidersHorizontal,
  LayoutDashboard,
  Map,
  ShieldAlert,
  Waves,
  BarChart3,
  CheckSquare,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { INDIAN_STATES } from "@/data/constants";
import { useLanguageStore } from "@/stores/languageStore";
import "./liquid-glass-navbar.css";

interface DashboardNavProps {
  selectedRegion: string;
  onRegionChange: (region: string) => void;
  dataScope: "india" | "world";
  onScopeChange: (scope: "india" | "world") => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  onExportReport?: () => void;
  lastUpdatedTime?: string;
}

export function AppleLiquidDashboardNav({
  selectedRegion,
  onRegionChange,
  dataScope,
  onScopeChange,
  onRefresh,
  isRefreshing = false,
  onExportReport,
  lastUpdatedTime,
}: DashboardNavProps) {
  const { t } = useLanguageStore();
  const navigate = useNavigate();
  const location = useLocation();

  // Mouse-following Glare
  const navRef = React.useRef<HTMLElement | null>(null);
  const [glarePos, setGlarePos] = React.useState({ x: 0, y: 0, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    setGlarePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  // Active Pill Sliding Geometry
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const [pillStyle, setPillStyle] = React.useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const [activeTab, setActiveTab] = React.useState<string>("dashboard");

  const updatePill = React.useCallback(() => {
    if (!trackRef.current) return;
    const activeBtn = trackRef.current.querySelector<HTMLElement>(`[data-nav-id="${activeTab}"]`);
    if (activeBtn) {
      const trackRect = trackRef.current.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      setPillStyle({
        left: btnRect.left - trackRect.left,
        width: btnRect.width,
        opacity: 1,
      });
    }
  }, [activeTab]);

  React.useEffect(() => {
    const path = location.pathname;
    if (path.startsWith("/live-map")) setActiveTab("live-map");
    else if (path.startsWith("/alerts")) setActiveTab("alerts");
    else if (path.startsWith("/flood-history")) setActiveTab("flood-history");
    else if (path.startsWith("/analytics")) setActiveTab("analytics");
    else setActiveTab("dashboard");
  }, [location.pathname]);

  React.useEffect(() => {
    const timer = setTimeout(updatePill, 50);
    window.addEventListener("resize", updatePill);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePill);
    };
  }, [updatePill]);

  const formatTime = React.useCallback((timeInput?: string) => {
    const pad = (n: number) => n.toString().padStart(2, "0");
    if (!timeInput) {
      const now = new Date();
      return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} IST`;
    }
    const d = new Date(timeInput);
    if (isNaN(d.getTime())) {
      const now = new Date();
      return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} IST`;
    }
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} IST`;
  }, []);

  const [currentSyncTime, setCurrentSyncTime] = React.useState<string>(() => formatTime(lastUpdatedTime));

  React.useEffect(() => {
    if (lastUpdatedTime) {
      setCurrentSyncTime(formatTime(lastUpdatedTime));
    } else {
      setCurrentSyncTime(formatTime());
    }
  }, [lastUpdatedTime, formatTime]);

  const selectedRegionName =
    selectedRegion === "ALL"
      ? t.allIndia || "All India (National Grid)"
      : INDIAN_STATES.find((s) => s.code === selectedRegion)?.name ?? selectedRegion;

  return (
    <nav
      ref={navRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Apple Liquid Glass Command Toolbar"
      className="luxury-lightning-panel rakshak-liquid-nav relative z-20 flex flex-wrap items-center justify-between gap-3 p-2.5 sm:p-3"
    >
      {/* 1. Mouse-following glare overlay */}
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

      {/* LEFT: Live Status Indicator & Scope Pill */}
      <div className="relative z-10 flex items-center gap-2.5 pl-1">
        {/* Live Pulse Indicator */}
        <div className="flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-black shadow-sm backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-600 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#166534]" />
          </span>
          <span className="font-extrabold uppercase tracking-wider text-[10px] sm:text-xs text-[#166534] live-text">
            {t.liveDataGrid}
          </span>
        </div>

        {/* Floating Priority Scope Switcher (India-First vs World) — Warm Champagne-Gold Plated */}
        <div className="rakshak-champagne-container flex items-center gap-1 rounded-full p-1 backdrop-blur-md">
          {/* 1. Indian Feed / India First pill */}
          <button
            type="button"
            onClick={() => onScopeChange("india")}
            className={`rakshak-nav-btn flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-black rounded-full cursor-pointer select-none transition-all ${
              dataScope === "india" ? "rakshak-champagne-pill" : "rakshak-champagne-pill-inactive"
            }`}
          >
            <span className="flex h-3 w-4 shrink-0 flex-col overflow-hidden rounded-[2px] shadow-xs border border-[#85431E]/40" aria-hidden="true">
              <span className="h-1/3 w-full bg-[#FF9933]" />
              <span className="flex h-1/3 w-full items-center justify-center bg-white">
                <span className="h-0.5 w-0.5 rounded-full bg-[#000080]" />
              </span>
              <span className="h-1/3 w-full bg-[#138808]" />
            </span>
            <span className="font-black" style={{ color: "#000000" }}>{t.indiaFirst}</span>
          </button>

          {/* 2. Global Feed pill */}
          <button
            type="button"
            onClick={() => onScopeChange("world")}
            className={`rakshak-nav-btn flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-black rounded-full cursor-pointer select-none transition-all ${
              dataScope === "world" ? "rakshak-champagne-pill" : "rakshak-champagne-pill-inactive"
            }`}
          >
            <Globe className="h-3.5 w-3.5" style={{ color: "#000000" }} />
            <span className="font-black" style={{ color: "#000000" }}>{t.globalFeed}</span>
          </button>
        </div>
      </div>

      {/* CENTER: Navigation Track with Spring Active Pill */}
      <div className="relative z-10 hidden md:flex items-center">
        <div ref={trackRef} className="rakshak-pill-track">
          {/* Spring Bouncy Sliding Active Pill */}
          <div
            className="rakshak-active-pill"
            style={{
              left: `${pillStyle.left}px`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />

          <button
            type="button"
            data-nav-id="dashboard"
            onClick={() => {
              setActiveTab("dashboard");
              navigate("/dashboard");
            }}
            className={`rakshak-nav-btn ${activeTab === "dashboard" ? "active" : ""}`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Overview</span>
          </button>

          <button
            type="button"
            data-nav-id="live-map"
            onClick={() => {
              setActiveTab("live-map");
              navigate("/live-map");
            }}
            className={`rakshak-nav-btn ${activeTab === "live-map" ? "active" : ""}`}
          >
            <Map className="h-3.5 w-3.5" />
            <span>Live Map</span>
          </button>

          <button
            type="button"
            data-nav-id="alerts"
            onClick={() => {
              setActiveTab("alerts");
              navigate("/alerts");
            }}
            className={`rakshak-nav-btn ${activeTab === "alerts" ? "active" : ""}`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Alerts</span>
          </button>

          <button
            type="button"
            data-nav-id="flood-history"
            onClick={() => {
              setActiveTab("flood-history");
              navigate("/flood-history");
            }}
            className={`rakshak-nav-btn ${activeTab === "flood-history" ? "active" : ""}`}
          >
            <Waves className="h-3.5 w-3.5" />
            <span>Incident History</span>
          </button>

          <button
            type="button"
            data-nav-id="analytics"
            onClick={() => {
              setActiveTab("analytics");
              navigate("/analytics");
            }}
            className={`rakshak-nav-btn ${activeTab === "analytics" ? "active" : ""}`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Analytics</span>
          </button>
        </div>
      </div>

      {/* RIGHT: Jurisdiction Dropdown (All India / States) — Warm Champagne-Gold Plated */}
      <div className="relative z-10 flex items-center gap-2 pr-1">
        {/* Jurisdiction Selector Dropdown — Fully Champagne-Gold Plated */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="rakshak-nav-btn rakshak-champagne-pill group flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black cursor-pointer select-none"
              style={{ color: "#000000" }}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 stroke-[2.5]" style={{ color: "#000000" }} />
              <span className="max-w-[140px] truncate sm:max-w-[200px] font-black" style={{ color: "#000000" }}>
                {selectedRegionName}
              </span>
              <ChevronDown className="h-3 w-3 stroke-[2.5] opacity-90" style={{ color: "#000000" }} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="max-h-72 w-56 overflow-y-auto rounded-2xl border-[#85431E]/45 bg-gradient-to-b from-[#FDF6EC] via-[#E8C89A] to-[#D4A36E] p-1.5 shadow-2xl backdrop-blur-2xl text-[#000000]"
          >
            <DropdownMenuLabel className="text-[11px] font-black uppercase tracking-wider text-black text-[#000000]">
              {t.filterState}
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-[#85431E]/30" />
            <DropdownMenuItem
              onClick={() => onRegionChange("ALL")}
              className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-black transition-colors cursor-pointer ${
                selectedRegion === "ALL"
                  ? "bg-gradient-to-r from-[#FFFDF9] via-[#F5DEBE] to-[#E2BC8C] text-black border border-[#85431E]/50 shadow-xs"
                  : "text-black hover:bg-white/30"
              }`}
            >
              <span className="text-black text-[#000000] font-black">{t.allIndia}</span>
              {selectedRegion === "ALL" && <Check className="h-3.5 w-3.5 text-black text-[#000000] stroke-[3]" />}
            </DropdownMenuItem>
            {INDIAN_STATES.map((state) => {
              const isSelected = selectedRegion === state.code;
              return (
                <DropdownMenuItem
                  key={state.code}
                  onClick={() => onRegionChange(state.code)}
                  className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-black transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-gradient-to-r from-[#FFFDF9] via-[#F5DEBE] to-[#E2BC8C] text-black border border-[#85431E]/50 shadow-xs"
                      : "text-black hover:bg-white/30"
                  }`}
                >
                  <span className="truncate text-black text-[#000000] font-black">{state.name}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 text-black text-[#000000] stroke-[3]" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}

interface AnalyticsNavProps {
  timeRange: "all" | "5y" | "recent";
  onTimeRangeChange: (range: "all" | "5y" | "recent") => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export function AppleLiquidAnalyticsNav({
  timeRange,
  onTimeRangeChange,
  onRefresh,
  isRefreshing = false,
}: AnalyticsNavProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // Mouse-following Glare
  const navRef = React.useRef<HTMLElement | null>(null);
  const [glarePos, setGlarePos] = React.useState({ x: 0, y: 0, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    setGlarePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  // Active Pill Sliding Geometry
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const [pillStyle, setPillStyle] = React.useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const [activeTab, setActiveTab] = React.useState<string>("analytics");

  const updatePill = React.useCallback(() => {
    if (!trackRef.current) return;
    const activeBtn = trackRef.current.querySelector<HTMLElement>(`[data-nav-id="${activeTab}"]`);
    if (activeBtn) {
      const trackRect = trackRef.current.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      setPillStyle({
        left: btnRect.left - trackRect.left,
        width: btnRect.width,
        opacity: 1,
      });
    }
  }, [activeTab]);

  React.useEffect(() => {
    const path = location.pathname;
    if (path.startsWith("/alerts")) setActiveTab("alerts");
    else if (path.startsWith("/flood-history")) setActiveTab("flood-history");
    else if (path.startsWith("/analytics")) setActiveTab("analytics");
    else setActiveTab("dashboard");
  }, [location.pathname]);

  React.useEffect(() => {
    const timer = setTimeout(updatePill, 50);
    window.addEventListener("resize", updatePill);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePill);
    };
  }, [updatePill]);

  return (
    <nav
      ref={navRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Apple Liquid Glass Analytics Navigation"
      className="rakshak-liquid-nav rakshak-analytics-nav relative z-20 flex flex-wrap items-center justify-between gap-3 p-2.5 sm:p-3"
    >
      {/* 1. Mouse-following glare overlay */}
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

      {/* LEFT: Live Telemetry Indicator & Time Range Pill */}
      <div className="relative z-10 flex items-center gap-2.5 pl-1">
        <div className="flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-black shadow-sm backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="font-bold uppercase tracking-wider text-[10px] sm:text-xs text-black hazard-analytics-heading">
            HAZARD ANALYTICS GRID
          </span>
        </div>

        {/* Timeframe Scope Selector — Warm Champagne-Gold Plated */}
        <div className="flex items-center gap-1 rounded-full border border-[#85431E]/45 bg-gradient-to-r from-[#FDF6EC] via-[#E8C89A] to-[#D4A36E] p-1 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.8),0_2px_6px_rgba(133,67,30,0.18)] backdrop-blur-md">
          {(["all", "5y", "recent"] as const).map((tr) => (
            <button
              key={tr}
              type="button"
              onClick={() => onTimeRangeChange(tr)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-black rounded-full transition-all duration-200 cursor-pointer ${
                timeRange === tr
                  ? "bg-gradient-to-r from-[#FFFDF9] via-[#F5DEBE] to-[#E2BC8C] text-black border border-[#85431E]/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_1px_4px_rgba(133,67,30,0.22)]"
                  : "text-black hover:bg-white/30"
              }`}
            >
              <span className="text-black text-[#000000] font-black">
                {tr === "all" ? "ALL TIME" : tr === "5y" ? "PAST 5 YEAR" : "RECENT MAJOR"}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* CENTER: Navigation Track with Spring Active Pill */}
      <div className="relative z-10 hidden md:flex items-center">
        <div ref={trackRef} className="rakshak-pill-track">
          <div
            className="rakshak-active-pill"
            style={{
              left: `${pillStyle.left}px`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />

          <button
            type="button"
            data-nav-id="dashboard"
            onClick={() => {
              setActiveTab("dashboard");
              navigate("/dashboard");
            }}
            className={`rakshak-nav-btn ${activeTab === "dashboard" ? "active" : ""}`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Overview</span>
          </button>

          <button
            type="button"
            data-nav-id="live-map"
            onClick={() => {
              setActiveTab("live-map");
              navigate("/live-map");
            }}
            className={`rakshak-nav-btn ${activeTab === "live-map" ? "active" : ""}`}
          >
            <Map className="h-3.5 w-3.5" />
            <span>Live Map</span>
          </button>

          <button
            type="button"
            data-nav-id="alerts"
            onClick={() => {
              setActiveTab("alerts");
              navigate("/alerts");
            }}
            className={`rakshak-nav-btn ${activeTab === "alerts" ? "active" : ""}`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Alerts</span>
          </button>

          <button
            type="button"
            data-nav-id="flood-history"
            onClick={() => {
              setActiveTab("flood-history");
              navigate("/flood-history");
            }}
            className={`rakshak-nav-btn ${activeTab === "flood-history" ? "active" : ""}`}
          >
            <Waves className="h-3.5 w-3.5" />
            <span>Incident History</span>
          </button>

          <button
            type="button"
            data-nav-id="analytics"
            onClick={() => {
              setActiveTab("analytics");
              navigate("/analytics");
            }}
            className={`rakshak-nav-btn ${activeTab === "analytics" ? "active" : ""}`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Analytics</span>
          </button>
        </div>
      </div>

      {/* RIGHT: Refresh Action */}
      <div className="relative z-10 flex items-center gap-2.5 pr-1">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="rakshak-action-btn gap-1.5"
          title="Refresh analytics dataset"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-emerald-400 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:inline">Refresh Analytics</span>
        </button>
      </div>
    </nav>
  );
}

interface IncidentNavProps {
  activeTab: "events" | "gallery";
  onTabChange: (tab: "events" | "gallery") => void;
  eventsCount?: number;
  photosCount?: number;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export function AppleLiquidIncidentNav({
  activeTab: subTab,
  onTabChange,
  eventsCount = 0,
  photosCount = 0,
  onRefresh,
  isRefreshing = false,
}: IncidentNavProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // Mouse-following Glare
  const navRef = React.useRef<HTMLElement | null>(null);
  const [glarePos, setGlarePos] = React.useState({ x: 0, y: 0, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    setGlarePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  // Active Pill Sliding Geometry
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const [pillStyle, setPillStyle] = React.useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const [activeTab, setActiveTab] = React.useState<string>("flood-history");

  const updatePill = React.useCallback(() => {
    if (!trackRef.current) return;
    const activeBtn = trackRef.current.querySelector<HTMLElement>(`[data-nav-id="${activeTab}"]`);
    if (activeBtn) {
      const trackRect = trackRef.current.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      setPillStyle({
        left: btnRect.left - trackRect.left,
        width: btnRect.width,
        opacity: 1,
      });
    }
  }, [activeTab]);

  React.useEffect(() => {
    const path = location.pathname;
    if (path.startsWith("/alerts")) setActiveTab("alerts");
    else if (path.startsWith("/flood-history") || path.startsWith("/incident")) setActiveTab("flood-history");
    else if (path.startsWith("/analytics")) setActiveTab("analytics");
    else setActiveTab("dashboard");
  }, [location.pathname]);

  React.useEffect(() => {
    const timer = setTimeout(updatePill, 50);
    window.addEventListener("resize", updatePill);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePill);
    };
  }, [updatePill]);

  return (
    <nav
      ref={navRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Apple Liquid Glass Incident Archive Navigation"
      className="rakshak-liquid-nav rakshak-incident-nav relative z-20 flex flex-wrap items-center justify-between gap-3 p-2.5 sm:p-3"
    >
      {/* 1. Mouse-following glare overlay */}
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

      {/* LEFT: Live Telemetry Indicator & Subtab Switcher */}
      <div className="relative z-10 flex items-center gap-2.5 pl-1">
        <div className="flex items-center gap-2 rounded-full bg-black/10 border border-black/20 px-3 py-1 text-xs font-black text-[#111111] shadow-sm backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-600 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-700" />
          </span>
          <span className="font-extrabold uppercase tracking-wider text-[10px] sm:text-xs text-[#111111]">
            INCIDENT ARCHIVE GRID
          </span>
        </div>

        {/* Disaster Events vs Photo Evidence Pill Switcher — Warm Champagne-Gold Plated */}
        <div className="flex items-center gap-1 rounded-full border border-[#85431E]/45 bg-gradient-to-r from-[#FDF6EC] via-[#E8C89A] to-[#D4A36E] p-1 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.8),0_2px_6px_rgba(133,67,30,0.18)] backdrop-blur-md">
          <button
            type="button"
            onClick={() => onTabChange("events")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-black rounded-full transition-all duration-200 cursor-pointer ${
              subTab === "events"
                ? "bg-gradient-to-r from-[#FFFDF9] via-[#F5DEBE] to-[#E2BC8C] text-black border border-[#85431E]/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_1px_4px_rgba(133,67,30,0.22)]"
                : "text-black hover:bg-white/30"
            }`}
          >
            <span className="font-extrabold tracking-wide text-black">Disaster Events</span>{" "}
            <span className="font-black text-black">
              ({eventsCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange("gallery")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-black rounded-full transition-all duration-200 cursor-pointer ${
              subTab === "gallery"
                ? "bg-gradient-to-r from-[#FFFDF9] via-[#F5DEBE] to-[#E2BC8C] text-black border border-[#85431E]/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_1px_4px_rgba(133,67,30,0.22)]"
                : "text-black hover:bg-white/30"
            }`}
          >
            <span className="font-extrabold tracking-wide text-black">Photo Evidence</span>{" "}
            <span className="font-black text-black">
              ({photosCount})
            </span>
          </button>
        </div>
      </div>

      {/* CENTER: Navigation Track with Spring Active Pill */}
      <div className="relative z-10 hidden md:flex items-center">
        <div ref={trackRef} className="rakshak-pill-track">
          <div
            className="rakshak-active-pill"
            style={{
              left: `${pillStyle.left}px`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />

          <button
            type="button"
            data-nav-id="dashboard"
            onClick={() => {
              setActiveTab("dashboard");
              navigate("/dashboard");
            }}
            className={`rakshak-nav-btn ${activeTab === "dashboard" ? "active" : ""}`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Overview</span>
          </button>

          <button
            type="button"
            data-nav-id="live-map"
            onClick={() => {
              setActiveTab("live-map");
              navigate("/live-map");
            }}
            className={`rakshak-nav-btn ${activeTab === "live-map" ? "active" : ""}`}
          >
            <Map className="h-3.5 w-3.5" />
            <span>Live Map</span>
          </button>

          <button
            type="button"
            data-nav-id="alerts"
            onClick={() => {
              setActiveTab("alerts");
              navigate("/alerts");
            }}
            className={`rakshak-nav-btn ${activeTab === "alerts" ? "active" : ""}`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Alerts</span>
          </button>

          <button
            type="button"
            data-nav-id="flood-history"
            onClick={() => {
              setActiveTab("flood-history");
              navigate("/flood-history");
            }}
            className={`rakshak-nav-btn ${activeTab === "flood-history" ? "active" : ""}`}
          >
            <Waves className="h-3.5 w-3.5" />
            <span>Incident History</span>
          </button>

          <button
            type="button"
            data-nav-id="analytics"
            onClick={() => {
              setActiveTab("analytics");
              navigate("/analytics");
            }}
            className={`rakshak-nav-btn ${activeTab === "analytics" ? "active" : ""}`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Analytics</span>
          </button>
        </div>
      </div>

      {/* RIGHT: Refresh Action */}
      <div className="relative z-10 flex items-center gap-2.5 pr-1">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="rakshak-action-btn gap-1.5"
          title="Refresh incident ledger"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-sky-400 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:inline">Refresh Ledger</span>
        </button>
      </div>
    </nav>
  );
}



export interface AlertsNavProps {
  connectionStatus: string;
  dataScope: "india" | "world";
  onScopeChange: (scope: "india" | "world") => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  isSelectionMode?: boolean;
  onToggleSelectionMode?: () => void;
  selectedMergeCount?: number;
  onOpenMergeModal?: () => void;
}

export function AppleLiquidAlertsNav({
  connectionStatus,
  dataScope,
  onScopeChange,
  onRefresh,
  isRefreshing = false,
  isSelectionMode = false,
  onToggleSelectionMode,
  selectedMergeCount = 0,
  onOpenMergeModal,
}: AlertsNavProps) {
  const { t } = useLanguageStore();
  const navigate = useNavigate();
  const location = useLocation();

  // Mouse-following Glare
  const navRef = React.useRef<HTMLElement | null>(null);
  const [glarePos, setGlarePos] = React.useState({ x: 0, y: 0, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    setGlarePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  // Active Pill Sliding Geometry
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const [pillStyle, setPillStyle] = React.useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const [activeTab, setActiveTab] = React.useState<string>("alerts");

  const updatePill = React.useCallback(() => {
    if (!trackRef.current) return;
    const activeBtn = trackRef.current.querySelector<HTMLElement>(`[data-nav-id="${activeTab}"]`);
    if (activeBtn) {
      const trackRect = trackRef.current.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      setPillStyle({
        left: btnRect.left - trackRect.left,
        width: btnRect.width,
        opacity: 1,
      });
    }
  }, [activeTab]);

  React.useEffect(() => {
    const path = location.pathname;
    if (path.startsWith("/alerts")) setActiveTab("alerts");
    else if (path.startsWith("/flood-history") || path.startsWith("/incident")) setActiveTab("flood-history");
    else if (path.startsWith("/analytics")) setActiveTab("analytics");
    else setActiveTab("dashboard");
  }, [location.pathname]);

  React.useEffect(() => {
    const timer = setTimeout(updatePill, 50);
    window.addEventListener("resize", updatePill);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePill);
    };
  }, [updatePill]);

  return (
    <nav
      ref={navRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Apple Liquid Glass National Alerts Navigation"
      className="rakshak-liquid-nav rakshak-alerts-nav relative z-20 flex flex-wrap items-center justify-between gap-3 p-2.5 sm:p-3"
    >
      {/* 1. Mouse-following glare overlay */}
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

      {/* LEFT: Live Telemetry Indicator & Stream Status */}
      <div className="relative z-10 flex items-center gap-2.5 pl-1">
        <div className="flex items-center gap-2 rounded-full bg-[#D39858]/30 border border-[#85431E]/40 px-3 py-1 text-xs font-black text-[#111111] shadow-sm backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                connectionStatus === "CONNECTED" ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                connectionStatus === "CONNECTED" ? "bg-emerald-600" : "bg-amber-600"
              }`}
            />
          </span>
          <span className="font-black uppercase tracking-wider text-[10px] sm:text-xs text-[#111111]">
            {connectionStatus === "CONNECTED" ? (
              <span className="text-[#111111] font-black">NATIONAL ALERTS BUS LIVE</span>
            ) : (
              <span className="text-[#111111] font-black">STREAM: {connectionStatus}</span>
            )}
          </span>
        </div>

        {/* Scope Pill Switcher (INDIA FIRST WORLD) — Warm Champagne-Gold Plated */}
        <div className="flex items-center gap-1 rounded-full border border-[#85431E]/45 bg-gradient-to-r from-[#FDF6EC] via-[#E8C89A] to-[#D4A36E] p-1 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.8),0_2px_6px_rgba(133,67,30,0.18)]">
          <button
            type="button"
            onClick={() => onScopeChange("india")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-black rounded-full transition-all duration-200 cursor-pointer ${
              dataScope === "india"
                ? "bg-gradient-to-r from-[#FFFDF9] via-[#F5DEBE] to-[#E2BC8C] text-black border border-[#85431E]/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_1px_4px_rgba(133,67,30,0.22)]"
                : "text-black hover:bg-white/30"
            }`}
          >
            🇮🇳 India First
          </button>
          <button
            type="button"
            onClick={() => onScopeChange("world")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-black rounded-full transition-all duration-200 cursor-pointer ${
              dataScope === "world"
                ? "bg-gradient-to-r from-[#FFFDF9] via-[#F5DEBE] to-[#E2BC8C] text-black border border-[#85431E]/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_1px_4px_rgba(133,67,30,0.22)]"
                : "text-black hover:bg-white/30"
            }`}
          >
            🌍 World
          </button>
        </div>
      </div>

      {/* CENTER: Navigation Track with Spring Active Pill */}
      <div className="relative z-10 hidden md:flex items-center">
        <div ref={trackRef} className="rakshak-pill-track">
          <div
            className="rakshak-active-pill"
            style={{
              left: `${pillStyle.left}px`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />

          <button
            type="button"
            data-nav-id="dashboard"
            onClick={() => {
              setActiveTab("dashboard");
              navigate("/dashboard");
            }}
            className={`rakshak-nav-btn ${activeTab === "dashboard" ? "active" : ""}`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>{t.overview || "Overview"}</span>
          </button>

          <button
            type="button"
            data-nav-id="live-map"
            onClick={() => {
              setActiveTab("live-map");
              navigate("/live-map");
            }}
            className={`rakshak-nav-btn ${activeTab === "live-map" ? "active" : ""}`}
          >
            <Map className="h-3.5 w-3.5" />
            <span>Live Map</span>
          </button>

          <button
            type="button"
            data-nav-id="alerts"
            onClick={() => {
              setActiveTab("alerts");
              navigate("/alerts");
            }}
            className={`rakshak-nav-btn ${activeTab === "alerts" ? "active" : ""}`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>{t.alerts || "Alerts"}</span>
          </button>

          <button
            type="button"
            data-nav-id="flood-history"
            onClick={() => {
              setActiveTab("flood-history");
              navigate("/flood-history");
            }}
            className={`rakshak-nav-btn ${activeTab === "flood-history" ? "active" : ""}`}
          >
            <Waves className="h-3.5 w-3.5" />
            <span>{t.incidentHistory || "Incident History"}</span>
          </button>

          <button
            type="button"
            data-nav-id="analytics"
            onClick={() => {
              setActiveTab("analytics");
              navigate("/analytics");
            }}
            className={`rakshak-nav-btn ${activeTab === "analytics" ? "active" : ""}`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>{t.analytics || "Analytics"}</span>
          </button>
        </div>
      </div>

      {/* RIGHT: Actions */}
      <div className="relative z-10 flex items-center gap-2 pr-1">
        {onToggleSelectionMode && (
          <button
            type="button"
            onClick={onToggleSelectionMode}
            className={`rakshak-action-btn gap-1.5 ${
              isSelectionMode ? "!border-sky-400/50 !bg-sky-500/20 !text-sky-300 font-bold" : ""
            }`}
          >
            <CheckSquare className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isSelectionMode ? (t.cancelSelect || "Cancel Select") : (t.mergeMode || "Merge Mode")}</span>
          </button>
        )}

        {isSelectionMode && onOpenMergeModal && (
          <button
            type="button"
            disabled={selectedMergeCount < 2}
            onClick={onOpenMergeModal}
            className="rakshak-action-btn !bg-amber-500/20 !border-amber-500/40 !text-amber-300 gap-1.5 font-bold disabled:opacity-50"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Merge ({selectedMergeCount})</span>
          </button>
        )}

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="rakshak-action-btn gap-1.5"
          title="Force Alerts telemetry refresh"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-emerald-400 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>
    </nav>
  );
}

interface AuthNavProps {
  isFlippedToRegister: boolean;
  onSelectTab: (isRegister: boolean) => void;
  currentLanguage: string;
  onLanguageChange: (lang: string) => void;
  onReturnHome: () => void;
  gridStatusText?: string;
  signInLabel?: string;
  registerLabel?: string;
}

export function AppleLiquidAuthNav({
  isFlippedToRegister,
  onSelectTab,
  currentLanguage,
  onLanguageChange,
  onReturnHome,
  gridStatusText = "24x7 ACTIVE",
  signInLabel = "SIGN IN",
  registerLabel = "REGISTER",
}: AuthNavProps) {
  // Mouse-following Glare
  const navRef = React.useRef<HTMLElement | null>(null);
  const [glarePos, setGlarePos] = React.useState({ x: 0, y: 0, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    setGlarePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  // Active Pill Sliding Geometry between SIGN IN and REGISTER
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const [pillStyle, setPillStyle] = React.useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const updatePill = React.useCallback(() => {
    if (!trackRef.current) return;
    const targetId = isFlippedToRegister ? "navRegister" : "navSignIn";
    const activeBtn = trackRef.current.querySelector<HTMLElement>(`#${targetId}`);
    if (activeBtn) {
      const trackRect = trackRef.current.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      setPillStyle({
        left: btnRect.left - trackRect.left,
        width: btnRect.width,
        opacity: 1,
      });
    }
  }, [isFlippedToRegister]);

  React.useEffect(() => {
    const timer = setTimeout(updatePill, 40);
    window.addEventListener("resize", updatePill);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePill);
    };
  }, [updatePill]);

  return (
    <header
      ref={navRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="rakshak-liquid-nav relative w-full max-w-[960px] mx-auto mb-6 flex items-center justify-between gap-4 p-2.5 sm:p-3"
      style={{
        zIndex: 50,
      }}
    >
      {/* 1. Mouse-following glare overlay */}
      <div className="rakshak-mouse-glare" style={{ opacity: glarePos.opacity }}>
        <div
          className="rakshak-mouse-glare-spot"
          style={{
            left: `${glarePos.x}px`,
            top: `${glarePos.y}px`,
          }}
        />
      </div>

      {/* 2. Top Glass Shimmer line */}
      <div className="rakshak-glass-shimmer" />

      {/* BRAND LEFT */}
      <button
        type="button"
        className="relative z-10 flex items-center gap-1 font-black tracking-tight text-white transition-transform active:scale-95 bg-transparent border-none cursor-pointer pl-2"
        onClick={onReturnHome}
      >
        <span className="text-sm sm:text-base font-extrabold tracking-widest text-slate-100">RAKSHAK-</span>
        <b className="text-sm sm:text-base font-black text-sky-400">X</b>
      </button>

      {/* CENTER: Fluid Bouncy Active Navigation Pill */}
      <nav className="relative z-10 flex items-center">
        <div ref={trackRef} className="rakshak-pill-track">
          {/* Spring Bouncy Sliding Active Pill */}
          <div
            className="rakshak-active-pill"
            style={{
              left: `${pillStyle.left}px`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />

          <button
            id="navSignIn"
            type="button"
            className={`rakshak-nav-btn ${!isFlippedToRegister ? "active" : ""}`}
            onClick={() => onSelectTab(false)}
          >
            <span>{signInLabel}</span>
          </button>

          <button
            id="navRegister"
            type="button"
            className={`rakshak-nav-btn ${isFlippedToRegister ? "active" : ""}`}
            onClick={() => onSelectTab(true)}
          >
            <span>{registerLabel}</span>
          </button>
        </div>
      </nav>

      {/* RIGHT INNER ACTIONS */}
      <div className="relative z-10 flex items-center gap-2.5 pr-1">
        {/* Telemetry Status */}
        <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-extrabold text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>{gridStatusText}</span>
        </div>

        {/* 22 OFFICIAL SCHEDULED LANGUAGES */}
        <select
          id="languageSelect"
          className="rakshak-action-btn appearance-none bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] text-xs font-black text-black border border-black/30 rounded-xl px-3 py-1 cursor-pointer pr-4 shadow-sm"
          aria-label="Select language"
          value={currentLanguage}
          onChange={(e) => onLanguageChange(e.target.value)}
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी (Hindi)</option>
          <option value="bn">বাংলা (Bengali)</option>
          <option value="te">తెలుగు (Telugu)</option>
          <option value="mr">मराठी (Marathi)</option>
          <option value="ta">தமிழ் (Tamil)</option>
          <option value="gu">ગુજરાતી (Gujarati)</option>
          <option value="ur">اردو (Urdu)</option>
          <option value="kn">ಕನ್ನಡ (Kannada)</option>
          <option value="ml">മലയാളം (Malayalam)</option>
          <option value="or">ଓଡ଼ିଆ (Odia)</option>
          <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
          <option value="as">অসমীয়া (Assamese)</option>
          <option value="mai">मैथिली (Maithili)</option>
          <option value="sat">ᱥᱟᱱᱛᱟᱲᱤ (Santali)</option>
          <option value="ks">کٲشُر (Kashmiri)</option>
          <option value="ne">नेपाली (Nepali)</option>
          <option value="kok">कोंकणी (Konkani)</option>
          <option value="doi">डोगरी (Dogri)</option>
          <option value="sd">سنڌي (Sindhi)</option>
          <option value="brx">बर’ (Bodo)</option>
          <option value="sa">संस्कृतम् (Sanskrit)</option>
        </select>

        {/* Close / Return button */}
        <button
          type="button"
          aria-label="Close authentication panel"
          className="rakshak-action-btn h-8 w-8 !p-0 text-base font-bold text-slate-300 hover:text-white"
          onClick={onReturnHome}
        >
          ×
        </button>
      </div>
    </header>
  );
}

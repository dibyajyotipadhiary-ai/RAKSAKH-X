import * as React from "react";
import {
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  Clock,
  Radio,
} from "lucide-react";
import { WeatherAtmosphereVisual } from "./WeatherAtmosphereVisual";
import { HourlyTemperatureCurve } from "./HourlyTemperatureCurve";
import { WeatherDynamicIcon } from "./WeatherIcons";
import { Button } from "@/components/ui/button";
import type {
  NormalizedWeatherData,
  WeatherLocationOption,
} from "@/services/weatherService";
import { PRESET_INDIAN_LOCATIONS } from "@/services/weatherService";

interface WeatherHeroCardProps {
  weather: NormalizedWeatherData;
  currentLocationName: string;
  isGpsActive: boolean;
  onSelectLocation: (loc: WeatherLocationOption) => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  onOpen48HourForecast: () => void;
  className?: string;
}

export function WeatherHeroCard({
  weather,
  currentLocationName,
  isGpsActive,
  onSelectLocation,
  onRefresh,
  isRefreshing = false,
  onOpen48HourForecast,
  className = "",
}: WeatherHeroCardProps) {
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const {
    tempC = 33,
    feelsLikeC = 38,
    tempHighC = 34,
    tempLowC = 26,
    condition = "Haze",
    isDay = true,
    summary = "Thunderstorms. Highs 32 to 34°C and lows 25 to 27°C.",
    hourly = [],
    timestamp = "",
  } = weather || {};

  const filteredLocations = React.useMemo(() => {
    if (!searchQuery.trim()) return PRESET_INDIAN_LOCATIONS;
    const q = searchQuery.toLowerCase();
    return PRESET_INDIAN_LOCATIONS.filter(
      (l) => l.name.toLowerCase().includes(q) || l.state.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const formattedTime = React.useMemo(() => {
    if (!timestamp) return new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    try {
      return new Date(timestamp).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      });
    } catch {
      return "Just now";
    }
  }, [timestamp]);

  return (
    <div
      className={`relative overflow-hidden rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-6 sm:p-8 shadow-[0_24px_64px_rgba(133,67,30,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)] backdrop-blur-3xl transition-all duration-300 ${className}`}
    >
      {/* 1. Animated Lighting Reflection Sweep across Polished Gold */}
      <div
        className="pointer-events-none absolute -inset-y-12 -inset-x-32 z-0 gold-sweep-beam"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 20%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0.05) 80%, transparent 100%)",
          animation: "goldDashboardSweep 9s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        }}
      />

      {/* 2. Specular Top Bevel */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/85 to-transparent" />

      {/* 3. Subtle Atmospheric Glow Layer */}
      <WeatherAtmosphereVisual condition={condition} isDay={isDay} className="opacity-25" />

      {/* 4. Top Header: Location Selector, Live Badge, and Actions */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#85431E]/30 pb-4">
        {/* Left: Location Pin & City Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsLocationDropdownOpen(!isLocationDropdownOpen)}
            aria-expanded={isLocationDropdownOpen}
            className="group inline-flex items-center gap-2 rounded-2xl border border-[#85431E]/60 bg-gradient-to-r from-[#F7DDBE] via-[#E2B887] to-[#CA9052] px-4 py-2 text-sm sm:text-base font-black text-[#111111] shadow-[0_2px_10px_rgba(133,67,30,0.25),inset_0_1px_1px_rgba(255,255,255,0.7)] backdrop-blur-md transition-all duration-200 hover:border-[#85431E] hover:scale-[1.02]"
          >
            <MapPin className="h-4 w-4 text-[#85431E] shrink-0" />
            <span className="tracking-tight text-[#111111] font-black">
              {currentLocationName || weather.villageOrCity || weather.stationName}
            </span>
            {isGpsActive && (
              <span className="flex h-2 w-2 rounded-full bg-[#14532D] animate-pulse" title="GPS Active" />
            )}
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#451A03] transition-transform duration-200 ${
                isLocationDropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Location Dropdown Modal */}
          {isLocationDropdownOpen && (
            <div className="absolute left-0 top-full mt-2 z-50 w-72 sm:w-80 rounded-2xl border border-[#85431E]/70 bg-[#1C0A07]/98 p-3 shadow-2xl backdrop-blur-2xl animate-in fade-in slide-in-from-top-2">
              <div className="relative mb-2">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#F7DDBE]" />
                <input
                  type="text"
                  placeholder="Search Indian city or village..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-[#85431E]/60 bg-[#2A100B] py-1.5 pl-8 pr-3 text-xs text-[#F7DDBE] placeholder:text-[#F7DDBE]/60 focus:border-[#F7DDBE] focus:outline-none"
                />
              </div>

              <div className="max-h-56 overflow-y-auto space-y-1 pr-1 scrollbar-thin">
                {filteredLocations.map((loc) => (
                  <button
                    key={`${loc.name}-${loc.state}`}
                    onClick={() => {
                      onSelectLocation(loc);
                      setIsLocationDropdownOpen(false);
                      setSearchQuery("");
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#F7DDBE] transition-all hover:bg-[#34150F] hover:text-white"
                  >
                    <span className="font-black text-white">{loc.name}</span>
                    <span className="text-[10px] text-[#E2B887]">{loc.state}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Telemetry Indicator & Manual Refresh */}
        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1C0A07] px-3.5 py-1 text-[11px] font-black text-[#F7DDBE] border border-[#85431E] shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="tracking-wider uppercase text-[10px] sm:text-[11px] font-black">
              LIVE METEOROLOGICAL GRID
            </span>
          </div>

          <div className="hidden sm:inline-flex items-center gap-1 text-[11px] font-black text-[#34150F] bg-gradient-to-r from-[#F7DDBE]/60 to-[#E2B887]/60 border border-[#85431E]/40 px-3 py-1 rounded-full shadow-xs">
            <Clock className="h-3 w-3 text-[#85431E]" />
            <span>Updated:</span>
            <span className="font-mono text-[#111111]">{formattedTime}</span>
          </div>

          <Button
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="h-8 w-8 p-0 rounded-full bg-[#1C0A07] text-[#F7DDBE] border border-[#85431E] hover:bg-[#34150F] shadow-sm"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin text-[#FF9933]" : "text-[#F7DDBE]"}`} />
          </Button>
        </div>
      </div>

      {/* 5. Main Hero Metrics: Huge Black Temperature, Condition & High/Low */}
      <div className="relative z-10 mt-6 sm:mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
        {/* Left Column: Big Temperature & Condition */}
        <div className="lg:col-span-6 space-y-1">
          <div className="flex items-start gap-4">
            <h1 className="font-sans text-6xl sm:text-7xl md:text-8xl font-black tracking-tighter text-[#111111] drop-shadow-[0_2px_4px_rgba(255,255,255,0.4)]">
              {Math.round(tempC)}°
            </h1>
            <div className="pt-2">
              <WeatherDynamicIcon condition={condition} isDay={isDay} size={48} />
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-[#111111] tracking-wide">
            {condition}
          </h2>

          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs sm:text-sm font-black text-[#34150F]">
            <span className="flex items-center gap-1 text-[#85431E]">
              <ArrowUp className="h-3.5 w-3.5 stroke-[2.5]" />
              {tempHighC}°C
            </span>
            <span className="text-[#85431E]/40">•</span>
            <span className="flex items-center gap-1 text-[#1E3A8A]">
              <ArrowDown className="h-3.5 w-3.5 stroke-[2.5]" />
              {tempLowC}°C
            </span>
            <span className="text-[#85431E]/40">•</span>
            <span>
              Feels like <span className="font-black text-[#111111]">{Math.round(feelsLikeC)}°C</span>
            </span>
          </div>
        </div>

        {/* Right Column: Natural Language Meteorological Summary */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-4 shadow-sm backdrop-blur-md">
            <div className="flex items-start gap-2.5">
              <Sparkles className="h-4 w-4 text-[#85431E] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-black text-[#111111] leading-relaxed">
                {summary}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 6. Hourly Spline Curve strip */}
      <div className="relative z-10 mt-8 pt-5 border-t border-[#85431E]/30">
        <HourlyTemperatureCurve
          hourly={hourly}
          onOpen48HourForecast={onOpen48HourForecast}
        />
      </div>

      {/* CSS Keyframe for Metallic Light Sweep */}
      <style>{`
        @keyframes goldDashboardSweep {
          0% {
            transform: translateX(-150%) skewX(-25deg);
            opacity: 0;
          }
          30% {
            opacity: 0.35;
          }
          60% {
            opacity: 0.35;
          }
          100% {
            transform: translateX(250%) skewX(-25deg);
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .gold-sweep-beam {
            animation: none !important;
            opacity: 0.05 !important;
          }
        }
      `}</style>
    </div>
  );
}

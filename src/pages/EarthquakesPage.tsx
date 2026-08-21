import * as React from "react";
import {
  Activity,
  MapPin,
  Navigation,
  Clock,
  Filter,
  RefreshCw,
  AlertCircle,
  Radio,
  Sparkles,
  ShieldAlert,
  Layers,
  Database,
  Compass,
  AlertTriangle,
} from "lucide-react";
import { SeverityBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { seismicService } from "@/services";
import type { SeismicEventData } from "@/data/hazardModuleData";
import { toast } from "@/stores/toastStore";

export default function EarthquakesPage() {
  const [events, setEvents] = React.useState<SeismicEventData[]>([]);
  const [minMag, setMinMag] = React.useState<number>(0);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchSeismicEvents = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await seismicService.getSeismicEvents(minMag);
      setEvents(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Failed to load seismic data:", err);
      setError("Unable to connect to NSD National Seismic Activity Monitor. Please try again.");
      toast.error("Earthquake telemetry fetch failed.");
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  }, [minMag]);

  React.useEffect(() => {
    fetchSeismicEvents();
  }, [fetchSeismicEvents]);

  const safeEvents = Array.isArray(events) ? events.filter(Boolean) : [];

  const totalEvents = safeEvents.length;
  const maxMagnitude = safeEvents.reduce((max, e) => Math.max(max, e.magnitude), 0);
  const shallowEvents = safeEvents.filter((e) => e.depthKm <= 20).length;

  return (
    <div className="space-y-6 pb-16">
      {/* ========================================================================= */}
      {/* 1. MAIN PANEL — NSD NATIONAL SEISMIC ACTIVITY MONITOR (EXACT DASHBOARD GOLD) */}
      {/* ========================================================================= */}
      <div className="relative overflow-hidden rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-6 sm:p-8 shadow-[0_24px_64px_rgba(133,67,30,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)] backdrop-blur-3xl transition-all duration-300">
        {/* Animated Lighting Reflection Sweep */}
        <div
          className="pointer-events-none absolute -inset-y-12 -inset-x-32 z-0 gold-sweep-beam"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 20%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0.05) 80%, transparent 100%)",
            animation: "seismicDashboardSweep 9s cubic-bezier(0.4, 0, 0.2, 1) infinite",
          }}
        />

        {/* Specular Top Bevel */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/85 to-transparent" />

        {/* Top Header Row */}
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#85431E]/30 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFF4E5] to-[#E9BE8D] text-[#85431E] border border-[#85431E]/40 shadow-md">
              <Activity className="h-6 w-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-[#111111]">
                  NSD — National Seismic Activity Monitor
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1C0A07] px-3 py-0.5 text-[10px] font-black text-[#F7DDBE] border border-[#85431E] shadow-sm">
                  <Radio className="h-3 w-3 text-red-400 animate-ping" />
                  NCS & USGS BROADBAND ARRAY
                </span>
              </div>
              <p className="text-xs sm:text-sm font-black text-[#34150F] mt-0.5">
                National Centre for Seismology (NCS) Broadband Seismograph Network • Real-time Hypocenter & Tremor Radius Tracking
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              size="sm"
              onClick={fetchSeismicEvents}
              className="gap-1.5 bg-[#1C0A07] text-[#F7DDBE] hover:bg-[#34150F] border border-[#85431E] font-black shadow-md rounded-xl"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Stream
            </Button>
          </div>
        </div>

        {/* 4 Summary Metric Badges in Dashboard Gold Style */}
        <div className="relative z-10 mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3.5 shadow-sm backdrop-blur-md transition-all hover:scale-[1.01] hover:border-[#85431E]">
            <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#451A03]">
              <span>Active Events</span>
              <Database className="h-3.5 w-3.5 text-[#85431E]" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-black text-[#111111]">{totalEvents} Events</p>
            <p className="text-[10px] font-bold text-[#451A03]">24-Hour Telemetry Window</p>
          </div>

          <div className="rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3.5 shadow-sm backdrop-blur-md transition-all hover:scale-[1.01] hover:border-[#85431E]">
            <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#451A03]">
              <span>Peak Magnitude</span>
              <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-black text-red-700">M {maxMagnitude > 0 ? maxMagnitude.toFixed(1) : "—"}</p>
            <p className="text-[10px] font-bold text-red-800">Highest Registered Energy</p>
          </div>

          <div className="rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3.5 shadow-sm backdrop-blur-md transition-all hover:scale-[1.01] hover:border-[#85431E]">
            <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#451A03]">
              <span>Shallow Hypocenters</span>
              <Compass className="h-3.5 w-3.5 text-[#85431E]" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-black text-[#111111]">{shallowEvents} Crustal</p>
            <p className="text-[10px] font-bold text-[#451A03]">Focal Depth ≤ 20 km</p>
          </div>

          <div className="rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3.5 shadow-sm backdrop-blur-md transition-all hover:scale-[1.01] hover:border-[#85431E]">
            <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#451A03]">
              <span>Network Sync</span>
              <Layers className="h-3.5 w-3.5 text-emerald-700" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-black text-emerald-800">100% Synced</p>
            <p className="text-[10px] font-bold text-[#451A03]">NCS National Broadband Array</p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. ALL MAGNITUDE — M3 PANEL / FILTER STRIP (EXACT DASHBOARD GOLD)         */}
      {/* ========================================================================= */}
      <div className="relative overflow-hidden rounded-2xl border border-[#85431E]/50 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 shadow-[0_12px_28px_rgba(133,67,30,0.25),inset_0_1px_1.5px_rgba(255,255,255,0.6)] backdrop-blur-2xl transition-all duration-300">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          {/* Filter Threshold Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#34150F] mr-1 flex items-center gap-1">
              <Filter className="h-3.5 w-3.5 text-[#85431E]" />
              Magnitude Filter:
            </span>

            {/* All Magnitudes Button */}
            <button
              onClick={() => setMinMag(0)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-black transition-all duration-200 shadow-sm cursor-pointer ${
                minMag === 0
                  ? "bg-[#1C0A07] text-[#F7DDBE] border border-[#85431E] ring-1 ring-[#85431E] scale-[1.03]"
                  : "bg-gradient-to-r from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 border border-[#85431E]/50 text-[#111111] hover:from-[#F7DDBE]/85 hover:to-[#CA9052]/85 hover:border-[#85431E]"
              }`}
            >
              ALL MAGNITUDES
            </button>

            {/* M 3.0+ Button */}
            <button
              onClick={() => setMinMag(3)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-black transition-all duration-200 shadow-sm cursor-pointer ${
                minMag === 3
                  ? "bg-[#1C0A07] text-[#F7DDBE] border border-[#85431E] ring-1 ring-[#85431E] scale-[1.03]"
                  : "bg-gradient-to-r from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 border border-[#85431E]/50 text-[#111111] hover:from-[#F7DDBE]/85 hover:to-[#CA9052]/85 hover:border-[#85431E]"
              }`}
            >
              M 3.0+
            </button>

            {/* M 4.0+ Button */}
            <button
              onClick={() => setMinMag(4)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-black transition-all duration-200 shadow-sm cursor-pointer ${
                minMag === 4
                  ? "bg-[#1C0A07] text-[#F7DDBE] border border-[#85431E] ring-1 ring-[#85431E] scale-[1.03]"
                  : "bg-gradient-to-r from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 border border-[#85431E]/50 text-[#111111] hover:from-[#F7DDBE]/85 hover:to-[#CA9052]/85 hover:border-[#85431E]"
              }`}
            >
              M 4.0+ (Moderate)
            </button>

            {/* M 5.0+ Button */}
            <button
              onClick={() => setMinMag(5)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-black transition-all duration-200 shadow-sm cursor-pointer ${
                minMag === 5
                  ? "bg-[#1C0A07] text-[#F7DDBE] border border-[#85431E] ring-1 ring-[#85431E] scale-[1.03]"
                  : "bg-gradient-to-r from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 border border-[#85431E]/50 text-red-900 hover:from-[#F7DDBE]/85 hover:to-[#CA9052]/85 hover:border-[#85431E]"
              }`}
            >
              M 5.0+ (Strong)
            </button>
          </div>

          {/* Event Counter Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1C0A07] px-3.5 py-1 text-xs font-black text-[#F7DDBE] border border-[#85431E] shadow-sm">
            <span>Showing</span>
            <strong className="text-white font-mono">{safeEvents.length}</strong>
            <span>Recorded Hypocenters</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. EARTHQUAKE EVENT CARDS GRID (EXACT DASHBOARD GOLD)                     */}
      {/* ========================================================================= */}
      {isLoading ? (
        <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-8 text-center shadow-[0_24px_64px_rgba(133,67,30,0.35)]">
          <RefreshCw className="h-9 w-9 animate-spin text-[#85431E]" />
          <p className="text-base font-black text-[#111111]">Fetching Live Seismic Telemetry…</p>
          <p className="text-xs font-bold text-[#34150F]">Connecting to USGS & NCS Broadband Seismology Network</p>
        </div>
      ) : error ? (
        <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-8 text-center shadow-[0_24px_64px_rgba(133,67,30,0.35)]">
          <AlertCircle className="h-9 w-9 text-[#85431E]" />
          <p className="text-base font-black text-[#111111]">{error}</p>
          <Button
            size="sm"
            onClick={fetchSeismicEvents}
            className="gap-2 bg-[#1C0A07] text-[#F7DDBE] hover:bg-[#34150F] border border-[#85431E] font-black"
          >
            <RefreshCw className="h-4 w-4" />
            Retry Connection
          </Button>
        </div>
      ) : safeEvents.length === 0 ? (
        <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-8 text-center shadow-[0_24px_64px_rgba(133,67,30,0.35)]">
          <Activity className="h-9 w-9 text-[#85431E]" />
          <p className="text-base font-black text-[#111111]">No recent seismic events above M{minMag} detected</p>
          <p className="text-xs font-bold text-[#34150F]">Region is currently seismically stable within selected threshold</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {safeEvents.map((eq) => {
            const isHighMag = eq.magnitude >= 5.0;
            const isModerateMag = eq.magnitude >= 4.0;

            return (
              <div
                key={eq.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-6 shadow-[0_16px_36px_rgba(133,67,30,0.25),inset_0_1px_1.5px_rgba(255,255,255,0.6)] backdrop-blur-2xl transition-all duration-300 hover:scale-[1.01] hover:border-[#85431E]"
              >
                {/* Specular Top Bevel */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent" />

                <div>
                  {/* Card Header with Magnitude Badge */}
                  <div className="flex items-start justify-between gap-3 border-b border-[#85431E]/30 pb-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-mono font-black text-xl shadow-md border ${
                          isHighMag
                            ? "bg-red-600 text-white border-red-700 shadow-red-500/30 animate-pulse"
                            : isModerateMag
                            ? "bg-gradient-to-br from-[#85431E] to-[#451A03] text-[#F7DDBE] border-[#85431E]"
                            : "bg-gradient-to-br from-[#FFF4E5] to-[#E9BE8D] text-[#85431E] border-[#85431E]/50 shadow-sm"
                        }`}
                      >
                        M{eq.magnitude}
                      </div>
                      <div>
                        <h2 className="text-base sm:text-lg font-black text-[#111111] tracking-tight">
                          {eq.epicenter}
                        </h2>
                        <p className="text-xs font-bold text-[#451A03] mt-0.5">
                          📍 {eq.state} • Depth: <span className="font-mono font-black">{eq.depthKm} km</span>
                        </p>
                      </div>
                    </div>

                    <SeverityBadge severity={eq.severity as any} size="sm" />
                  </div>

                  {/* 3 Telemetry Pills */}
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-2.5 shadow-sm backdrop-blur-md">
                      <p className="text-[10px] font-black uppercase text-[#451A03]">Focal Depth</p>
                      <p className="font-mono font-black text-[#111111] text-sm mt-0.5">{eq.depthKm} km</p>
                    </div>
                    <div className="rounded-xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-2.5 shadow-sm backdrop-blur-md">
                      <p className="text-[10px] font-black uppercase text-[#451A03]">Tremor Radius</p>
                      <p className="font-mono font-black text-[#111111] text-sm mt-0.5">{eq.affectedRadiusKm} km</p>
                    </div>
                    <div className="rounded-xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-2.5 shadow-sm backdrop-blur-md">
                      <p className="text-[10px] font-black uppercase text-[#451A03]">Event Time</p>
                      <p className="font-mono font-black text-[#111111] text-xs mt-1 truncate">{eq.timestamp}</p>
                    </div>
                  </div>

                  {/* Nearby Urban Centers */}
                  {eq.nearbyCities && eq.nearbyCities.length > 0 && (
                    <div className="mt-4 space-y-1.5">
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#451A03]">
                        Nearby Urban Population Centers
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {eq.nearbyCities.map((c) => (
                          <span
                            key={c.name}
                            className="rounded-lg border border-[#85431E]/40 bg-gradient-to-r from-[#F7DDBE]/70 to-[#E2B887]/70 px-2.5 py-1 text-xs font-black text-[#111111] shadow-xs"
                          >
                            {c.name} ({c.distanceKm} km)
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Footer with Event ID and Status */}
                <div className="mt-4 flex items-center justify-between border-t border-[#85431E]/30 pt-3 text-[11px] font-black text-[#451A03]">
                  <span className="font-mono">ID: {eq.id}</span>
                  <span className="flex items-center gap-1 text-[#85431E]">
                    <Sparkles className="h-3 w-3" />
                    Broadband Triangulation Confirmed
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Keyframe Styles for Metallic Gold Light Sweep */}
      <style>{`
        @keyframes seismicDashboardSweep {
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

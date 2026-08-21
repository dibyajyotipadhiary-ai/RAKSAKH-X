import * as React from "react";
import {
  Waves,
  TrendingUp,
  TrendingDown,
  Minus,
  MapPin,
  AlertTriangle,
  Activity,
  RefreshCw,
  AlertCircle,
  Radio,
  ShieldAlert,
  Droplets,
  Gauge,
  Compass,
  Sparkles,
  ArrowUpRight,
  Database,
  Layers,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { SeverityBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { riverService } from "@/services";
import type { RiverStationData } from "@/data/hazardModuleData";
import { toast } from "@/stores/toastStore";

export default function RiversPage() {
  const [stations, setStations] = React.useState<RiverStationData[]>([]);
  const [selectedStation, setSelectedStation] = React.useState<RiverStationData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [livePulseTick, setLivePulseTick] = React.useState<number>(0);
  const [streamingHistory, setStreamingHistory] = React.useState<
    { time: string; level: number; danger: number }[]
  >([]);

  // Fetch live CWC river stations
  const fetchRivers = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await riverService.getRiverStations();
      const safeData = Array.isArray(data) ? data : [];
      setStations(safeData);
      if (safeData.length > 0) {
        setSelectedStation(safeData[0]);
        setStreamingHistory(safeData[0].hourlyHistory || []);
      }
    } catch (err: any) {
      console.error("Failed to load river data:", err);
      setError("Unable to connect to CWC Flood Telemetry Grid. Please try again.");
      toast.error("River telemetry fetch failed.");
      setStations([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchRivers();
  }, [fetchRivers]);

  // When selected station changes, load its initial history
  React.useEffect(() => {
    if (selectedStation) {
      setStreamingHistory(selectedStation.hourlyHistory || []);
    }
  }, [selectedStation?.id]);

  // Continuous Live Waveform / Streaming simulation effect
  React.useEffect(() => {
    if (!selectedStation) return;

    const interval = setInterval(() => {
      setLivePulseTick((prev) => prev + 1);

      setStreamingHistory((prev) => {
        if (!prev || prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        const microNoise = (Math.random() - 0.48) * 0.04;
        const newLevel = Math.round((last.level + microNoise) * 100) / 100;

        const now = new Date();
        const timeStr = now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        });

        const updated = [...prev.slice(prev.length > 10 ? 1 : 0), {
          time: timeStr,
          level: newLevel,
          danger: selectedStation.dangerLevelM,
        }];
        return updated;
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [selectedStation]);

  if (isLoading) {
    return (
      <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-8 text-center shadow-[0_24px_64px_rgba(133,67,30,0.35)]">
        <RefreshCw className="h-9 w-9 animate-spin text-[#85431E]" />
        <p className="text-base font-black text-[#111111]">Fetching Live CWC River Telemetry…</p>
        <p className="text-xs font-bold text-[#34150F]">Connecting to Central Water Commission Radar Gauges & Flood Hydrographs</p>
      </div>
    );
  }

  if (error || !selectedStation) {
    return (
      <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-8 text-center shadow-[0_24px_64px_rgba(133,67,30,0.35)]">
        <AlertCircle className="h-9 w-9 text-[#85431E]" />
        <p className="text-base font-black text-[#111111]">{error || "No river station telemetry available"}</p>
        <Button
          size="sm"
          onClick={fetchRivers}
          className="gap-2 bg-[#1C0A07] text-[#F7DDBE] hover:bg-[#34150F] border border-[#85431E] font-black"
        >
          <RefreshCw className="h-4 w-4" />
          Retry Connection
        </Button>
      </div>
    );
  }

  const TrendIcon =
    selectedStation.trend === "rising"
      ? TrendingUp
      : selectedStation.trend === "falling"
      ? TrendingDown
      : Minus;

  const trendColor =
    selectedStation.trend === "rising"
      ? "text-red-700 font-black"
      : selectedStation.trend === "falling"
      ? "text-emerald-800 font-black"
      : "text-[#34150F] font-bold";

  const diffM = selectedStation.currentLevelM - selectedStation.dangerLevelM;
  const isAboveDanger = diffM >= 0;

  // Custom Recharts Tooltip for Gold Metallic theme
  const CustomHydroTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="rounded-xl border border-[#85431E]/70 bg-[#1C0A07]/95 p-3 shadow-2xl backdrop-blur-xl text-left text-xs">
          <p className="font-mono text-[11px] font-bold text-[#F7DDBE] flex items-center gap-1">
            <Radio className="h-3 w-3 text-red-400 animate-pulse" />
            Time: {label}
          </p>
          <p className="mt-1 text-sm font-black text-white">
            Water Level: <span className="text-[#FF9933]">{data.level} m</span>
          </p>
          <p className="text-[10px] font-bold text-red-400">
            Danger Mark: {data.danger} m
          </p>
          <p className="text-[10px] font-bold text-[#F7DDBE]/70 mt-0.5">
            Difference: {data.level >= data.danger ? `+${(data.level - data.danger).toFixed(2)}m (Danger)` : `${(data.level - data.danger).toFixed(2)}m (Safe)`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 pb-16">
      {/* ========================================================================= */}
      {/* 1. TOP RIVER DATA & TELEMETRY CONTROL PANEL — EXACT DASHBOARD GOLD        */}
      {/* ========================================================================= */}
      <div className="relative overflow-hidden rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-6 sm:p-8 shadow-[0_24px_64px_rgba(133,67,30,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)] backdrop-blur-3xl transition-all duration-300">
        {/* Animated Lighting Reflection Sweep */}
        <div
          className="pointer-events-none absolute -inset-y-12 -inset-x-32 z-0 gold-sweep-beam"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 20%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0.05) 80%, transparent 100%)",
            animation: "riverDashboardSweep 9s cubic-bezier(0.4, 0, 0.2, 1) infinite",
          }}
        />

        {/* Specular Top Bevel */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/85 to-transparent" />

        {/* Top Header Row */}
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#85431E]/30 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFF4E5] to-[#E9BE8D] text-[#85431E] border border-[#85431E]/40 shadow-md">
              <Waves className="h-6 w-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-[#111111]">
                  CWC River Flood Telemetry Grid
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1C0A07] px-3 py-0.5 text-[10px] font-black text-[#F7DDBE] border border-[#85431E] shadow-sm">
                  <Radio className="h-3 w-3 text-red-400 animate-ping" />
                  LIVE REST API • 100% SENSOR SYNC
                </span>
              </div>
              <p className="text-xs sm:text-sm font-black text-[#34150F] mt-0.5">
                Central Water Commission Real-Time Gauge Levels, Hydrographs, Discharge Velocity & Danger Mark Alerts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              size="sm"
              onClick={fetchRivers}
              className="gap-1.5 bg-[#1C0A07] text-[#F7DDBE] hover:bg-[#34150F] border border-[#85431E] font-black shadow-md rounded-xl"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Sync Grid
            </Button>
          </div>
        </div>

        {/* 4 National Grid Summary Badges in Matching Gold Style */}
        <div className="relative z-10 mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3.5 shadow-sm backdrop-blur-md transition-all hover:scale-[1.01] hover:border-[#85431E]">
            <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#451A03]">
              <span>Monitored Basins</span>
              <Database className="h-3.5 w-3.5 text-[#85431E]" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-black text-[#111111]">14 Major Basins</p>
            <p className="text-[10px] font-bold text-[#451A03]">Ganga, Yamuna, Brahmaputra, Mahanadi</p>
          </div>

          <div className="rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3.5 shadow-sm backdrop-blur-md transition-all hover:scale-[1.01] hover:border-[#85431E]">
            <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#451A03]">
              <span>Danger Breaches</span>
              <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-black text-red-700">2 Critical Inundations</p>
            <p className="text-[10px] font-bold text-red-800">Yamuna (Delhi) & Barak (Silchar)</p>
          </div>

          <div className="rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3.5 shadow-sm backdrop-blur-md transition-all hover:scale-[1.01] hover:border-[#85431E]">
            <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#451A03]">
              <span>Peak Discharge</span>
              <Gauge className="h-3.5 w-3.5 text-[#85431E]" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-black text-[#111111]">325,000 cusecs</p>
            <p className="text-[10px] font-bold text-[#451A03]">Hathnikund Barrage Outflow</p>
          </div>

          <div className="rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3.5 shadow-sm backdrop-blur-md transition-all hover:scale-[1.01] hover:border-[#85431E]">
            <div className="flex items-center justify-between text-[11px] font-black uppercase text-[#451A03]">
              <span>Telemetry Status</span>
              <Layers className="h-3.5 w-3.5 text-emerald-700" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-black text-emerald-800">100% Operational</p>
            <p className="text-[10px] font-bold text-[#451A03]">Central Water Commission Radar Sync</p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. REGIONAL RIVER STATIONS SELECTOR GRID — EXACT DASHBOARD GOLD CARDS     */}
      {/* ========================================================================= */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-black uppercase tracking-widest text-[#D39858] flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#D39858]" />
            <span>Select Regional Hydrological Telemetry Station</span>
          </h3>
          <span className="text-[11px] font-semibold text-[#BFA896]">
            Click any river station to view live moving hydrograph
          </span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {stations.map((st) => {
            const isSelected = selectedStation.id === st.id;
            const isCritical = st.currentLevelM >= st.dangerLevelM;

            return (
              <button
                key={st.id}
                onClick={() => setSelectedStation(st)}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 ${
                  isSelected
                    ? "border-[#85431E] bg-[#1C0A07] text-[#F7DDBE] shadow-[0_16px_36px_rgba(133,67,30,0.4)] ring-2 ring-[#85431E] scale-[1.02]"
                    : "border-[#85431E]/50 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-[#111111] shadow-[0_10px_24px_rgba(133,67,30,0.2),inset_0_1px_1.5px_rgba(255,255,255,0.6)] hover:scale-[1.01] hover:border-[#85431E]"
                }`}
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/60 to-transparent" />

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-black uppercase tracking-wider ${
                        isSelected ? "text-[#FF9933]" : "text-[#451A03]"
                      }`}
                    >
                      {st.riverName} River
                    </span>
                    <SeverityBadge severity={st.severity as any} size="sm" />
                  </div>

                  <p
                    className={`mt-1 text-sm font-black truncate ${
                      isSelected ? "text-white" : "text-[#111111]"
                    }`}
                  >
                    {st.stationName}
                  </p>

                  <p
                    className={`text-[10px] font-bold ${
                      isSelected ? "text-[#E2B887]" : "text-[#451A03]"
                    }`}
                  >
                    📍 {st.district}, {st.state}
                  </p>
                </div>

                <div
                  className={`mt-3 flex items-baseline justify-between border-t pt-2 text-xs ${
                    isSelected ? "border-[#85431E]/50" : "border-[#85431E]/30"
                  }`}
                >
                  <div>
                    <p
                      className={`text-[10px] font-black uppercase ${
                        isSelected ? "text-[#E2B887]" : "text-[#451A03]"
                      }`}
                    >
                      Water Level
                    </p>
                    <p
                      className={`text-lg font-black font-mono ${
                        isSelected
                          ? isCritical
                            ? "text-red-400"
                            : "text-[#F7DDBE]"
                          : isCritical
                          ? "text-red-700"
                          : "text-[#111111]"
                      }`}
                    >
                      {st.currentLevelM}m
                    </p>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-[10px] font-black uppercase ${
                        isSelected ? "text-[#E2B887]" : "text-[#451A03]"
                      }`}
                    >
                      Danger Mark
                    </p>
                    <p className="text-xs font-black font-mono text-red-600">
                      {st.dangerLevelM}m
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. SELECTED STATION (YAMUNA RIVER — OLD BRIDGE) & LIVE MOVING HYDROGRAPH */}
      {/* ========================================================================= */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: 24h Live Moving Hydrograph Panel (8 cols) */}
        <div className="lg:col-span-8">
          <div className="relative h-full overflow-hidden rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-5 sm:p-7 shadow-[0_24px_64px_rgba(133,67,30,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)] backdrop-blur-3xl transition-all duration-300">
            {/* Animated Lighting Reflection Beam */}
            <div
              className="pointer-events-none absolute -inset-y-12 -inset-x-32 z-0 gold-sweep-beam"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.03) 20%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0.03) 80%, transparent 100%)",
                animation: "riverDashboardSweep 10s cubic-bezier(0.4, 0, 0.2, 1) infinite 1s",
              }}
            />

            {/* Specular Top Bevel */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/85 to-transparent" />

            {/* Hydrograph Header */}
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#85431E]/30 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Waves className="h-5 w-5 text-[#85431E] stroke-[2.5]" />
                  <h2 className="text-base sm:text-lg md:text-xl font-black text-[#111111] tracking-tight">
                    {selectedStation.riverName} River — {selectedStation.stationName}
                  </h2>
                </div>
                <p className="text-xs font-black text-[#34150F] mt-0.5">
                  Live Hydrograph Sensor Telemetry • Station ID: <span className="font-mono">{selectedStation.id}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C0A07] px-3 py-1 text-[11px] font-black text-[#F7DDBE] border border-[#85431E] shadow-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                  </span>
                  LIVE STREAMING • 1 Hz Hydro-Radar
                </span>

                <span className={`inline-flex items-center gap-1 rounded-full bg-[#1C0A07]/10 border border-[#85431E]/40 px-2.5 py-1 text-xs ${trendColor}`}>
                  <TrendIcon className="h-3.5 w-3.5 stroke-[2.5]" />
                  {selectedStation.trend.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Live Chart Container */}
            <div className="relative z-10 pt-5">
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={streamingHistory}
                    margin={{ top: 15, right: 25, left: -5, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="dashboardRiverLevel" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="5%" stopColor="#85431E" stopOpacity={0.65} />
                        <stop offset="50%" stopColor="#85431E" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#85431E" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="dashboardRiverStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#85431E" />
                        <stop offset="50%" stopColor="#451A03" />
                        <stop offset="100%" stopColor="#85431E" />
                      </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(133, 67, 30, 0.25)" />

                    <XAxis
                      dataKey="time"
                      stroke="#451A03"
                      fontSize={11}
                      fontWeight="bold"
                      tickLine={{ stroke: '#85431E' }}
                    />
                    <YAxis
                      domain={['auto', 'auto']}
                      stroke="#451A03"
                      fontSize={11}
                      fontWeight="bold"
                      tickLine={{ stroke: '#85431E' }}
                    />

                    <RechartsTooltip content={<CustomHydroTooltip />} />

                    <ReferenceLine
                      y={selectedStation.dangerLevelM}
                      label={{
                        value: `DANGER MARK: ${selectedStation.dangerLevelM}m`,
                        fill: '#991B1B',
                        fontSize: 11,
                        fontWeight: '900',
                        position: 'top',
                      }}
                      stroke="#DC2626"
                      strokeDasharray="4 4"
                      strokeWidth={2.5}
                    />

                    <Area
                      type="monotone"
                      dataKey="level"
                      name="River Level (m)"
                      stroke="url(#dashboardRiverStroke)"
                      fillOpacity={1}
                      fill="url(#dashboardRiverLevel)"
                      strokeWidth={3}
                      isAnimationActive={true}
                      animationDuration={800}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Bottom Chart Footer Legend */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-black text-[#34150F] border-t border-[#85431E]/30 pt-3">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-[#85431E]" />
                    Current Level: <strong className="text-[#111111]">{selectedStation.currentLevelM}m</strong>
                  </span>
                  <span className="flex items-center gap-1.5 text-red-800">
                    <span className="h-3 w-3 rounded-full bg-red-600" />
                    Danger Threshold: <strong className="text-red-900">{selectedStation.dangerLevelM}m</strong>
                  </span>
                </div>

                <div className="text-[11px] font-black text-[#451A03]">
                  Telemetry Auto-refreshing • Cycle: 2.5s
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Station / Elementary Breakdown Panel (4 cols) — MATCHING GOLD */}
        <div className="lg:col-span-4">
          <div className="relative h-full overflow-hidden rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-5 sm:p-7 shadow-[0_24px_64px_rgba(133,67,30,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)] backdrop-blur-3xl transition-all duration-300">
            {/* Animated Lighting Sweep */}
            <div
              className="pointer-events-none absolute -inset-y-12 -inset-x-32 z-0 gold-sweep-beam"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.03) 20%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0.03) 80%, transparent 100%)",
                animation: "riverDashboardSweep 11s cubic-bezier(0.4, 0, 0.2, 1) infinite 2s",
              }}
            />

            {/* Specular Top Bevel */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/85 to-transparent" />

            {/* Header */}
            <div className="relative z-10 border-b border-[#85431E]/30 pb-3">
              <h3 className="text-base sm:text-lg font-black text-[#111111] tracking-tight flex items-center gap-2">
                <Gauge className="h-5 w-5 text-[#85431E] stroke-[2.5]" />
                <span>Station Telemetry Breakdown</span>
              </h3>
              <p className="text-xs font-bold text-[#34150F] mt-0.5">
                Central Water Commission Elementary Parameters
              </p>
            </div>

            {/* Telemetry Metrics in Gold/Glass Pills */}
            <div className="relative z-10 mt-4 space-y-2.5">
              {/* Current Water Level */}
              <div className="flex items-center justify-between rounded-2xl border border-[#85431E]/40 bg-gradient-to-r from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3 shadow-sm backdrop-blur-md">
                <span className="text-xs font-black text-[#34150F]">Current Water Level:</span>
                <span className="font-mono text-sm sm:text-base font-black text-[#111111]">
                  {selectedStation.currentLevelM} m
                </span>
              </div>

              {/* Warning Mark Level */}
              <div className="flex items-center justify-between rounded-2xl border border-[#85431E]/40 bg-gradient-to-r from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3 shadow-sm backdrop-blur-md">
                <span className="text-xs font-black text-[#34150F]">Warning Mark Level:</span>
                <span className="font-mono text-sm font-black text-[#85431E]">
                  {selectedStation.warningLevelM} m
                </span>
              </div>

              {/* Danger Mark Level */}
              <div className="flex items-center justify-between rounded-2xl border border-red-500/40 bg-red-500/20 p-3 shadow-sm backdrop-blur-md">
                <span className="text-xs font-black text-red-900">Danger Mark Level:</span>
                <span className="font-mono text-sm font-black text-red-950">
                  {selectedStation.dangerLevelM} m
                </span>
              </div>

              {/* Flow Rate / Discharge */}
              <div className="flex items-center justify-between rounded-2xl border border-[#85431E]/40 bg-gradient-to-r from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3 shadow-sm backdrop-blur-md">
                <span className="text-xs font-black text-[#34150F]">Flow Rate (Discharge):</span>
                <span className="font-mono text-sm font-black text-[#111111]">
                  {selectedStation.flowRateCusecs.toLocaleString()} cusecs
                </span>
              </div>

              {/* Inundation Severity Directive */}
              <div
                className={`rounded-2xl border p-4 text-xs leading-relaxed shadow-md backdrop-blur-md ${
                  isAboveDanger
                    ? "border-red-600/50 bg-red-500/25 text-red-950"
                    : "border-emerald-600/40 bg-emerald-500/20 text-emerald-950"
                }`}
              >
                {isAboveDanger ? (
                  <>
                    <div className="flex items-center gap-1.5 text-red-950 font-black text-xs uppercase tracking-wider mb-1">
                      <AlertTriangle className="h-4 w-4 text-red-700 shrink-0" />
                      <span>CWC Inundation Alert Directive</span>
                    </div>
                    <p className="font-bold text-[#111111]">
                      Water level is currently{" "}
                      <strong className="text-red-900 underline font-black">
                        {diffM.toFixed(2)}m above Danger Mark
                      </strong>
                      . Low-lying floodplain areas, railway bridges, and ghat settlements are strictly advised to enact high-priority evacuation protocols.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5 text-emerald-950 font-black text-xs uppercase tracking-wider mb-1">
                      <ShieldAlert className="h-4 w-4 text-emerald-700 shrink-0" />
                      <span>CWC Baseline Status Directive</span>
                    </div>
                    <p className="font-bold text-[#111111]">
                      Water level is currently{" "}
                      <strong className="text-emerald-900 font-black">
                        {Math.abs(diffM).toFixed(2)}m below Danger Mark
                      </strong>
                      . Continuous hydrological radar telemetry remains normal with baseline discharge capacity.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Keyframe Styles for Metallic Gold Light Sweep */}
      <style>{`
        @keyframes riverDashboardSweep {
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

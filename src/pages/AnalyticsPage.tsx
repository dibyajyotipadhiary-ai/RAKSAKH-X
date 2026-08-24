import * as React from "react";
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Calendar,
  Activity,
  Layers,
  ShieldAlert,
  Waves,
  CloudRain,
  Building,
  RefreshCw,
  Info,
  Database,
  Users,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HourglassLoader } from "@/components/ui/hourglass-loader";
import { AppleLiquidAnalyticsNav } from "@/components/navbar/AppleLiquidGlassNav";
import { AnimatedChartCard } from "@/components/analytics/AnimatedChartCard";
import {
  floodHistoryService,
  type FloodAnalyticsData,
} from "@/services/floodHistoryService";
import { toast } from "@/stores/toastStore";

const SEVERITY_COLORS: Record<string, string> = {
  critical: "#ef4444",
  high: "#D39858",
  moderate: "#85431E",
  low: "#10b981",
};

const CAUSE_COLORS = [
  "#D39858",
  "#85431E",
  "#B86835",
  "#E6B880",
  "#9E5125",
  "#F5DEB3",
];

// Custom Liquid Glass / Neomorphic Recharts Tooltip
function CustomAnalyticsTooltip({ active, payload, label, unit }: any) {
  if (active && Array.isArray(payload) && payload.length > 0) {
    return (
      <div className="rounded-2xl border border-black/30 bg-gradient-to-br from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] p-3.5 shadow-2xl backdrop-blur-2xl text-xs space-y-1.5 min-w-[170px] select-none text-black">
        {label && (
          <p className="font-black text-black border-b border-black/20 pb-1 mb-1 tracking-wide font-serif">
            {label}
          </p>
        )}
        {payload.map((entry: any, index: number) => {
          if (!entry) return null;
          const color = entry.color || entry.fill || entry.stroke || "#D39858";
          const name = entry.name || entry.dataKey || "Value";
          const val =
            typeof entry.value === "number"
              ? entry.value.toLocaleString()
              : (entry.value ?? 0);
          return (
            <div key={`tip-${index}`} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 font-bold text-black/80">
                <span className="h-2 w-2 rounded-full shadow-sm" style={{ backgroundColor: color }} />
                {name}:
              </span>
              <span className="font-mono font-black text-black">
                {val} {unit || ""}
              </span>
            </div>
          );
        })}
      </div>
    );
  }
  return null;
}

// Smooth Animated Counter for KPI metrics
function AnimatedNumber({ value, decimals = 0, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  const [displayVal, setDisplayVal] = React.useState<number>(0);
  const endVal = typeof value === "number" && !isNaN(value) ? value : 0;

  React.useEffect(() => {
    let startTime: number | null = null;
    const duration = 1100;
    const startVal = 0;

    let frameId: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (endVal - startVal) * easeOut;
      setDisplayVal(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [endVal]);

  const safeVal = isNaN(displayVal) ? 0 : displayVal;

  return (
    <span>
      {decimals > 0 ? safeVal.toFixed(decimals) : Math.round(safeVal).toLocaleString()}
      {suffix}
    </span>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = React.useState<FloodAnalyticsData | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = React.useState<boolean>(false);
  const [timeRange, setTimeRange] = React.useState<"all" | "5y" | "recent">("all");

  const loadAnalytics = React.useCallback(async () => {
    try {
      const res = await floodHistoryService.getAnalytics();
      setData(res);
    } catch (err) {
      console.error("Failed to load analytics:", err);
      toast.error("Failed to load analytics from server");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadAnalytics();
  };

  if (loading || !data) {
    return (
      <div className="py-24 text-center">
        <HourglassLoader size="lg" message="Synthesizing multi-decadal disaster analytics..." />
      </div>
    );
  }

  // Format charts data
  const severityPieData = Object.entries(data.severity_distribution || {}).map(([key, val]) => ({
    name: (key || "").toUpperCase(),
    value: val ?? 0,
    color: SEVERITY_COLORS[key] || "#94a3b8",
  }));

  const causePieData = Object.entries(data.cause_distribution || {}).map(([key, val], idx) => ({
    name: key || "Other",
    value: val ?? 0,
    color: CAUSE_COLORS[idx % CAUSE_COLORS.length],
  }));

  const infraData = Object.entries(data.infrastructure_impact_summary || {}).map(([key, val]) => ({
    sector: key || "Infrastructure",
    impactedIncidents: val ?? 0,
  }));

  return (
    <div className="rakshak-analytics-page relative space-y-6 pb-12 overflow-hidden">
      {/* Dynamic Multi-Layer Ambient Background Glow Animation */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="analytics-blob-1 absolute -top-28 left-1/4 h-96 w-96 rounded-full bg-gradient-to-tr from-[#D39858]/25 via-[#85431E]/30 to-emerald-600/20 blur-3xl" />
        <div className="analytics-blob-2 absolute top-1/3 -right-20 h-96 w-96 rounded-full bg-gradient-to-br from-emerald-600/25 via-[#D39858]/20 to-[#85431E]/25 blur-3xl" />
        <div className="analytics-blob-3 absolute bottom-20 left-10 h-80 w-80 rounded-full bg-gradient-to-tr from-amber-600/15 via-[#D39858]/20 to-teal-500/20 blur-3xl" />
      </div>

      {/* 1. Apple-Inspired Liquid Glass Analytics Navbar */}
      <AppleLiquidAnalyticsNav
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />

      {/* 2. Header Command Banner & Quick Stats */}
      <AnimatedChartCard delayMs={50}>
        <div className="flex flex-col gap-4 rounded-3xl liquid-glass analytics-card-interactive p-5 sm:p-6 shadow-xl border border-border/80">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/20 shadow-lg shadow-primary/10 transition-transform duration-300 group-hover:scale-105">
                <BarChart3 className="h-6 w-6 analytics-icon-animate" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white hazard-analytics-heading">
                    HAZARD ANALYTICS
                  </h1>
                  <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 flex items-center gap-1 shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping-slow" />
                    <span className="text-emerald-400 font-bold analytics-realtime">REAL-TIME</span>
                    <span className="text-muted-foreground">&</span>
                    <span className="text-emerald-400 font-bold analytics-historical">HISTORICAL</span>
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-medium">
                  Longitudinal flood frequency • Basin discharge correlation • State vulnerability indices • NDMA & CWC Verified Ledger
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-muted-foreground font-bold">
                Dataset: <strong className="text-white font-mono font-bold">{timeRange === "all" ? "ALL TIME" : timeRange === "5y" ? "PAST 5 YEAR" : "RECENT MAJOR"}</strong>
              </span>
            </div>
          </div>

          {/* Quick KPI Row with subtle entrance & hover animations */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-border/50 text-xs">
            <div className="analytics-kpi-card p-3 rounded-2xl bg-muted/20 border border-border/40 cursor-default">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider analytics-historical">Historical Events</span>
              <p className="font-mono text-xl font-bold text-foreground mt-0.5">
                <AnimatedNumber value={data.total_historical_events} />
              </p>
              <span className="text-[9px] text-emerald-400 font-semibold">100% Verified Records</span>
            </div>

            <div className="analytics-kpi-card p-3 rounded-2xl bg-muted/20 border border-border/40 cursor-default">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Verified Photographs</span>
              <p className="font-mono text-xl font-bold text-primary mt-0.5">
                <AnimatedNumber value={data.total_verified_photos} />
              </p>
              <span className="text-[9px] text-muted-foreground font-semibold">Forensic Provenance</span>
            </div>

            <div className="analytics-kpi-card p-3 rounded-2xl bg-muted/20 border border-border/40 cursor-default">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">States Analyzed</span>
              <p className="font-mono text-xl font-bold text-sky-400 mt-0.5">
                <AnimatedNumber value={data.total_states_analyzed} />
              </p>
              <span className="text-[9px] text-muted-foreground font-semibold">Across India</span>
            </div>

            <div className="analytics-kpi-card p-3 rounded-2xl bg-muted/20 border border-border/40 cursor-default">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Recorded Population Exposure</span>
              <p className="font-mono text-xl font-bold text-red-400 mt-0.5">
                <AnimatedNumber value={data.total_affected_population_recorded / 1000000} decimals={1} suffix="M" />
              </p>
              <span className="text-[9px] text-red-400/80 font-semibold">Multi-Decadal Sum</span>
            </div>
          </div>
        </div>
      </AnimatedChartCard>

      {/* Row 1: Yearly Trend Chart + Monthly Seasonality Curve */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* A. Flood Trend Chart */}
        <AnimatedChartCard delayMs={100}>
          <Card className="liquid-glass analytics-card-interactive rounded-3xl border border-border/80 shadow-xl overflow-hidden h-full">
            <CardHeader className="border-b border-border/60 pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm sm:text-base font-black tracking-tight flex items-center gap-2">
                    <TrendingUp className="h-4.5 w-4.5 text-primary analytics-icon-animate" />
                    <span>A. Longitudinal Flood Frequency & Impact Trend</span>
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Annual documented extreme flood occurrences & cumulative affected population (Millions)
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-6">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.yearly_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(211,152,88,0.12)" vertical={false} />
                    <XAxis dataKey="year" stroke="#D39858" fontSize={11} />
                    <YAxis yAxisId="left" stroke="#D39858" fontSize={11} allowDecimals={false} />
                    <YAxis yAxisId="right" orientation="right" stroke="#E6B880" fontSize={11} />
                    <Tooltip content={<CustomAnalyticsTooltip />} />
                    <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                    <Bar
                      yAxisId="left"
                      dataKey="events"
                      name="Major Flood Events"
                      fill="#D39858"
                      radius={[6, 6, 0, 0]}
                      isAnimationActive={true}
                      animationDuration={1200}
                      animationEasing="ease-out"
                    />
                    <Bar
                      yAxisId="right"
                      dataKey="affected_millions"
                      name="Affected Population (M)"
                      fill="#85431E"
                      radius={[6, 6, 0, 0]}
                      isAnimationActive={true}
                      animationDuration={1200}
                      animationEasing="ease-out"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-muted-foreground border-t border-border/40 pt-2">
                <span>Source: CWC & State Disaster Management Authorities</span>
                <span>Unit: Count & Millions | Last Updated: {data.last_updated}</span>
              </div>
            </CardContent>
          </Card>
        </AnimatedChartCard>

        {/* Monthly Seasonality & Monsoon Peak Hazard Curve */}
        <AnimatedChartCard delayMs={150}>
          <Card className="liquid-glass analytics-card-interactive rounded-3xl border border-border/80 shadow-xl overflow-hidden h-full">
            <CardHeader className="border-b border-border/60 pb-3">
              <div>
                <CardTitle className="text-sm sm:text-base font-black tracking-tight flex items-center gap-2">
                  <Calendar className="h-4.5 w-4.5 text-[#D39858] analytics-icon-animate" />
                  <span>B. Monthly Seasonality & Monsoon Surge Curve</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Monthly distribution of severe deluge events across Indian river basins
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-6">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthly_seasonality} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="monsoonGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#D39858" stopOpacity={0.75} />
                        <stop offset="95%" stopColor="#85431E" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(211,152,88,0.12)" vertical={false} />
                    <XAxis dataKey="month" stroke="#D39858" fontSize={11} />
                    <YAxis stroke="#D39858" fontSize={11} allowDecimals={false} />
                    <Tooltip content={<CustomAnalyticsTooltip unit="events" />} />
                    <Area
                      type="monotone"
                      dataKey="eventCount"
                      name="Severe Inundation Events"
                      stroke="#D39858"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#monsoonGrad)"
                      isAnimationActive={true}
                      animationDuration={1400}
                      animationEasing="ease-out"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-muted-foreground border-t border-border/40 pt-2">
                <span>Source: IMD Climate Diagnostic Bulletin</span>
                <span>Unit: Event Count | Peak: June–September</span>
              </div>
            </CardContent>
          </Card>
        </AnimatedChartCard>
      </div>

      {/* Row 2: State-wise Vulnerability & Severity Distribution */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* B. State-wise Flood Analysis (2 cols) */}
        <AnimatedChartCard delayMs={200} className="lg:col-span-2">
          <Card className="liquid-glass analytics-card-interactive rounded-3xl border border-border/80 shadow-xl overflow-hidden h-full">
            <CardHeader className="border-b border-border/60 pb-3">
              <div>
                <CardTitle className="text-sm sm:text-base font-black tracking-tight flex items-center gap-2">
                  <Layers className="h-4.5 w-4.5 text-primary analytics-icon-animate" />
                  <span>C. State-Wise Cumulative Flood Risk & Population Exposure</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Comparison of total recorded events and population exposure by Indian State
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-6">
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.state_breakdown}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 40, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" horizontal={false} />
                    <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                    <YAxis type="category" dataKey="state" stroke="#94a3b8" fontSize={11} width={90} />
                    <Tooltip content={<CustomAnalyticsTooltip />} />
                    <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "5px" }} />
                    <Bar
                      dataKey="critical_events"
                      name="Critical Events"
                      stackId="a"
                      fill="#ef4444"
                      isAnimationActive={true}
                      animationDuration={1200}
                      animationEasing="ease-out"
                    />
                    <Bar
                      dataKey="high_events"
                      name="High Events"
                      stackId="a"
                      fill="#f97316"
                      isAnimationActive={true}
                      animationDuration={1200}
                      animationEasing="ease-out"
                    />
                    <Bar
                      dataKey="moderate_events"
                      name="Moderate Events"
                      stackId="a"
                      fill="#eab308"
                      radius={[0, 6, 6, 0]}
                      isAnimationActive={true}
                      animationDuration={1200}
                      animationEasing="ease-out"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-muted-foreground border-t border-border/40 pt-2">
                <span>Source: NDMA Disaster Management Database</span>
                <span>Unit: Event Count by Severity Category</span>
              </div>
            </CardContent>
          </Card>
        </AnimatedChartCard>

        {/* D. Flood Severity Distribution (1 col) */}
        <AnimatedChartCard delayMs={250}>
          <Card className="liquid-glass analytics-card-interactive rounded-3xl border border-border/80 shadow-xl overflow-hidden h-full">
            <CardHeader className="border-b border-border/60 pb-3">
              <div>
                <CardTitle className="text-sm sm:text-base font-black tracking-tight flex items-center gap-2">
                  <ShieldAlert className="h-4.5 w-4.5 text-red-400 analytics-icon-animate" />
                  <span>D. Severity Breakdown</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Classification of recorded events
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-6">
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={severityPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                      isAnimationActive={true}
                      animationDuration={1200}
                      animationEasing="ease-out"
                    >
                      {severityPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomAnalyticsTooltip unit="events" />} />
                    <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "5px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-muted-foreground border-t border-border/40 pt-2">
                <span>Source: CWC & SDMA Categorization</span>
                <span>Unit: Percentage of Events</span>
              </div>
            </CardContent>
          </Card>
        </AnimatedChartCard>
      </div>

      {/* Row 3: Causal Distribution & Rainfall Correlation */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* E. Flood Cause Distribution */}
        <AnimatedChartCard delayMs={200}>
          <Card className="liquid-glass analytics-card-interactive rounded-3xl border border-border/80 shadow-xl overflow-hidden h-full">
            <CardHeader className="border-b border-border/60 pb-3">
              <div>
                <CardTitle className="text-sm sm:text-base font-black tracking-tight flex items-center gap-2">
                  <Waves className="h-4.5 w-4.5 text-sky-400 analytics-icon-animate" />
                  <span>E. Disaster Mechanism & Primary Cause Distribution</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Analysis of triggering mechanisms (River Overflow, Urban Cloudburst, Dam Surcharge)
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-6">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={causePieData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} interval={0} angle={-20} textAnchor="end" />
                    <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                    <Tooltip content={<CustomAnalyticsTooltip unit="incidents" />} />
                    <Bar
                      dataKey="value"
                      name="Documented Incidents"
                      fill="#38bdf8"
                      radius={[8, 8, 0, 0]}
                      isAnimationActive={true}
                      animationDuration={1200}
                      animationEasing="ease-out"
                    >
                      {causePieData.map((entry, index) => (
                        <Cell key={`cause-cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-muted-foreground border-t border-border/40 pt-2">
                <span>Source: National Flood Commission & IMD Reports</span>
                <span>Unit: Number of Historical Incidents</span>
              </div>
            </CardContent>
          </Card>
        </AnimatedChartCard>

        {/* F. Rainfall vs Population Impact Correlation */}
        <AnimatedChartCard delayMs={250}>
          <Card className="liquid-glass analytics-card-interactive rounded-3xl border border-border/80 shadow-xl overflow-hidden h-full">
            <CardHeader className="border-b border-border/60 pb-3">
              <div>
                <CardTitle className="text-sm sm:text-base font-black tracking-tight flex items-center gap-2">
                  <CloudRain className="h-4.5 w-4.5 text-[#D39858] analytics-icon-animate" />
                  <span>F. Precipitation Telemetry vs Population Exposure Correlation</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Scatter analysis between recorded rainfall (mm) and affected population (Thousands)
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-6">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(211,152,88,0.12)" />
                    <XAxis type="number" dataKey="rainfallMm" name="Rainfall" unit=" mm" stroke="#D39858" fontSize={11} />
                    <YAxis type="number" dataKey="affectedThousands" name="Affected" unit="k" stroke="#D39858" fontSize={11} />
                    <ZAxis range={[60, 200]} />
                    <Tooltip
                      cursor={{ strokeDasharray: "3 3" }}
                      content={<CustomAnalyticsTooltip />}
                    />
                    <Scatter
                      name="Flood Events"
                      data={data.rainfall_correlation_points}
                      fill="#D39858"
                      isAnimationActive={true}
                      animationDuration={1200}
                      animationEasing="ease-out"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-muted-foreground border-t border-border/40 pt-2">
                <span>Source: IMD Automated Weather Stations & Relief Ledgers</span>
                <span>Unit: mm Rainfall vs Thousands Affected</span>
              </div>
            </CardContent>
          </Card>
        </AnimatedChartCard>
      </div>

      {/* Row 4: Critical Infrastructure Impact Matrix */}
      <AnimatedChartCard delayMs={200}>
        <Card className="liquid-glass analytics-card-interactive rounded-3xl border border-border/80 shadow-xl overflow-hidden">
          <CardHeader className="border-b border-border/60 pb-3">
            <div>
              <CardTitle className="text-sm sm:text-base font-black tracking-tight flex items-center gap-2">
                <Building className="h-4.5 w-4.5 text-primary analytics-icon-animate" />
                <span>H. Critical Infrastructure Impact Breakdown</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Sectors most frequently disrupted across multi-decadal major Indian inundation events
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-6">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={infraData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" vertical={false} />
                  <XAxis dataKey="sector" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip content={<CustomAnalyticsTooltip unit="assets" />} />
                  <Bar
                    dataKey="impactedIncidents"
                    name="Severe Impact Count"
                    fill="#ec4899"
                    radius={[8, 8, 0, 0]}
                    isAnimationActive={true}
                    animationDuration={1200}
                    animationEasing="ease-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-muted-foreground border-t border-border/40 pt-2">
              <span>Source: Ministry of Housing and Urban Affairs & NDMA Post-Disaster Need Assessments</span>
              <span>Unit: Major Incident Count | Last Updated: {data.last_updated}</span>
            </div>
          </CardContent>
        </Card>
      </AnimatedChartCard>
    </div>
  );
}

import * as React from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import type { TimeSeriesDataPoint, CategoryDataPoint } from "@/data/mockDashboardData";

interface AnalyticsChartsSectionProps {
  hazardsOverTime?: TimeSeriesDataPoint[];
  hazardsByCategory?: CategoryDataPoint[];
  stateRiskDistribution?: { level: string; count: number; color: string }[];
}

// Custom Apple Liquid Glass tooltip
function CustomTooltip({ active, payload, label }: any) {
  if (active && Array.isArray(payload) && payload.length > 0) {
    return (
      <div className="rounded-2xl border border-[#D39858]/30 bg-[#34150F]/95 p-3.5 shadow-2xl text-xs space-y-1.5 backdrop-blur-xl">
        {label && <p className="font-bold text-[#F5E6D3] mb-1">{label}</p>}
        {payload.map((entry: any, index: number) => {
          if (!entry) return null;
          const color = entry.color || entry.fill || "#D39858";
          const name = entry.name || entry.dataKey || "Value";
          const val = entry.value !== undefined && entry.value !== null ? entry.value : 0;
          return (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 font-medium" style={{ color }}>
                <span className="h-2 w-2 rounded-full shadow-sm" style={{ backgroundColor: color }} />
                {name}:
              </span>
              <span className="font-mono font-extrabold text-white">{val}</span>
            </div>
          );
        })}
      </div>
    );
  }
  return null;
}

export function AnalyticsChartsSection({
  hazardsOverTime = [],
  hazardsByCategory = [],
  stateRiskDistribution = [],
}: AnalyticsChartsSectionProps) {
  const safeTimeData = Array.isArray(hazardsOverTime) ? hazardsOverTime.filter(Boolean) : [];
  const safeCategoryData = Array.isArray(hazardsByCategory) ? hazardsByCategory.filter(Boolean) : [];
  const safeRiskDist = Array.isArray(stateRiskDistribution) ? stateRiskDistribution.filter(Boolean) : [];

  const critCount = safeRiskDist.find((s) => (s?.level || "").toLowerCase() === "critical")?.count ?? 0;
  const highCount = safeRiskDist.find((s) => (s?.level || "").toLowerCase() === "high")?.count ?? 0;
  const modCount = safeRiskDist.find((s) => {
    const l = (s?.level || "").toLowerCase();
    return l === "moderate" || l === "medium";
  })?.count ?? 0;
  const lowCount = safeRiskDist.find((s) => (s?.level || "").toLowerCase() === "low")?.count ?? 0;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* Chart 1: Hazards Over Time (AreaChart - Spans 2 cols on lg) */}
      <Card className="lg:col-span-2 liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
        <CardHeader className="border-b border-border/60 pb-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight">National Hazard Activity (24 Hours)</CardTitle>
              <CardDescription className="text-xs font-medium text-[#D9C4B2]">
                Real-time incident frequency by hazard type across all Indian states
              </CardDescription>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold text-[#D9C4B2]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D39858] shadow-sm shadow-[#D39858]/50" /> Floods
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#85431E] shadow-sm shadow-[#85431E]/50" /> Heatwaves
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#B86835] shadow-sm shadow-[#B86835]/50" /> Fires
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-5">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={safeTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFloods" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D39858" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#D39858" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorHeatwaves" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#85431E" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#85431E" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorFires" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B86835" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#B86835" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#D39858" className="opacity-15" />
                <XAxis dataKey="time" stroke="#D39858" className="opacity-70" fontSize={11} tickLine={false} />
                <YAxis stroke="#D39858" className="opacity-70" fontSize={11} tickLine={false} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="floods" name="Floods" stroke="#D39858" fillOpacity={1} fill="url(#colorFloods)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="heatwaves" name="Heatwaves" stroke="#85431E" fillOpacity={1} fill="url(#colorHeatwaves)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="fires" name="Forest Fires" stroke="#B86835" fillOpacity={1} fill="url(#colorFires)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Chart 2: Hazard Distribution by Category */}
      <Card className="lg:col-span-1 liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
        <CardHeader className="border-b border-border/60 pb-3.5">
          <CardTitle className="text-base sm:text-lg font-black tracking-tight">Category Distribution</CardTitle>
          <CardDescription className="text-xs font-medium">
            Percentage breakdown of active national warnings
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-5">
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={safeCategoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="category"
                >
                  {safeCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || "#f97316"} stroke="currentColor" className="text-card stroke-[2px]" />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Custom legend list */}
          <div className="mt-3 space-y-1.5 border-t border-border/50 pt-3">
            {safeCategoryData.map((cat, idx) => (
              <div key={cat.category || `cat-${idx}`} className="flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full shadow-sm" style={{ backgroundColor: cat.color || "#38bdf8" }} />
                  {cat.category || "General"}
                </span>
                <span className="font-mono font-bold text-foreground">{cat.count ?? 0}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Chart 3: State Risk Level Distribution (Full width row) */}
      <Card className="lg:col-span-3 liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
        <CardHeader className="border-b border-border/60 pb-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight">State & UT Emergency Risk Breakdown</CardTitle>
              <CardDescription className="text-xs font-medium">
                Categorization of Indian States/UTs by current hazard severity threat level
              </CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono font-black">
              <span className="text-[#DC2626] font-black">{critCount} Critical</span>
              <span className="text-[#C2410C] font-black">{highCount} High</span>
              <span className="text-[#B45309] font-black">{modCount} Moderate</span>
              <span className="text-[#166534] font-black">{lowCount} Low</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-5">
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={safeRiskDist} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="opacity-10" horizontal={false} />
                <XAxis type="number" stroke="currentColor" className="opacity-60" fontSize={11} />
                <YAxis type="category" dataKey="level" stroke="currentColor" className="opacity-60" fontSize={11} width={70} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="States/UTs" radius={[0, 8, 8, 0]}>
                  {safeRiskDist.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.color || "#38bdf8"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


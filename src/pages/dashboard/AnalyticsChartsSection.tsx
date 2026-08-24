import * as React from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import type { TimeSeriesDataPoint, CategoryDataPoint } from "@/data/mockDashboardData";

interface AnalyticsChartsSectionProps {
  hazardsOverTime?: TimeSeriesDataPoint[];
  hazardsByCategory?: CategoryDataPoint[];
  stateRiskDistribution?: { level: string; count: number; color: string }[];
}

// Custom Apple Liquid Glass tooltip in Master Golden-Caramel Style
function CustomTooltip({ active, payload, label }: any) {
  if (active && Array.isArray(payload) && payload.length > 0) {
    return (
      <div
        className="rounded-2xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3 shadow-2xl text-xs space-y-1 select-none text-black backdrop-blur-md"
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      >
        {label && <p className="font-black text-black mb-1">{label}</p>}
        {payload.map((entry: any, index: number) => {
          if (!entry) return null;
          const color = entry.color || entry.fill || "#000000";
          const name = entry.name || entry.dataKey || "Value";
          const val = entry.value !== undefined && entry.value !== null ? entry.value : 0;
          return (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 font-bold text-black">
                <span className="h-2 w-2 rounded-full shadow-xs" style={{ backgroundColor: color }} />
                {name}:
              </span>
              <span className="font-mono font-black text-black">{val}</span>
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
    <div
      className="grid gap-3 lg:grid-cols-3 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Chart 1: Hazards Over Time */}
      <Card className="lg:col-span-2 relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black">
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />
        <CardHeader className="relative z-10 border-b border-black/20 pb-3 pt-3 px-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-sm sm:text-base font-black tracking-tight text-black uppercase">
                National Hazard Activity (24 Hours)
              </CardTitle>
              <CardDescription className="text-xs font-bold text-black">
                Real-time incident frequency by hazard type across Indian sectors
              </CardDescription>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-black text-black">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-blue-700 shadow-xs" /> Floods
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-700 shadow-xs" /> Heatwaves
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-700 shadow-xs" /> Fires
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="relative z-10 p-4 pt-4">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={safeTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFloods" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E40AF" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#1E40AF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorHeatwaves" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B45309" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#B45309" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorFires" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B91C1C" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#B91C1C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="floods" stroke="#1E40AF" strokeWidth={2.5} fillOpacity={1} fill="url(#colorFloods)" />
                <Area type="monotone" dataKey="heatwaves" stroke="#B45309" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHeatwaves)" />
                <Area type="monotone" dataKey="fires" stroke="#B91C1C" strokeWidth={2.5} fillOpacity={1} fill="url(#colorFires)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Chart 2: Category Breakdown */}
      <Card className="relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black">
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />
        <CardHeader className="relative z-10 border-b border-black/20 pb-3 pt-3 px-4">
          <CardTitle className="text-sm sm:text-base font-black tracking-tight text-black uppercase">
            Hazard Distribution
          </CardTitle>
          <CardDescription className="text-xs font-bold text-black">
            Active incident proportion by disaster domain
          </CardDescription>
        </CardHeader>
        <CardContent className="relative z-10 p-4 pt-4">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={safeCategoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <Bar dataKey="count" fill="#000000" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

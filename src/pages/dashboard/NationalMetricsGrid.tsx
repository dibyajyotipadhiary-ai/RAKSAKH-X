import * as React from "react";
import {
  Bell,
  ShieldAlert,
  MapPin,
  Users,
  CheckCircle,
  Database,
} from "lucide-react";
import type { NationalMetrics } from "@/data/mockDashboardData";

interface NationalMetricsGridProps {
  metrics?: Partial<NationalMetrics> | null;
  onFilterCritical?: () => void;
}

export function NationalMetricsGrid({ metrics, onFilterCritical }: NationalMetricsGridProps) {
  const activeAlerts = metrics?.activeAlerts ?? 12;
  const criticalAlerts = metrics?.criticalAlerts ?? 4;
  const affectedDistricts = metrics?.affectedDistricts ?? 87;
  const affectedPopulation = metrics?.affectedPopulation ?? "1.4M";
  const verifiedReports = typeof metrics?.verifiedCrowdReports === "number"
    ? metrics.verifiedCrowdReports.toLocaleString()
    : metrics?.verifiedCrowdReports ?? "842";
  const activeSources = metrics?.activeDataSources ?? 6;
  const totalSources = metrics?.totalDataSources ?? 6;

  const items = [
    {
      label: "Active Alerts",
      value: activeAlerts,
      unit: "",
      desc: "National hazard warnings",
      icon: Bell,
      trend: "+8% vs yesterday",
    },
    {
      label: "Critical Alerts",
      value: criticalAlerts,
      unit: "",
      desc: "Requires immediate action",
      icon: ShieldAlert,
      trend: "Immediate Response",
      isCritical: true,
      onClick: onFilterCritical,
    },
    {
      label: "Affected Districts",
      value: affectedDistricts,
      unit: "/ 785",
      desc: "Across 16 states & UTs",
      icon: MapPin,
      trend: "87 active sectors",
    },
    {
      label: "Population at Risk",
      value: affectedPopulation,
      unit: "",
      desc: "Estimated exposure",
      icon: Users,
      trend: "High density zones",
    },
    {
      label: "Verified Reports",
      value: verifiedReports,
      unit: "",
      desc: "Crowdsourced ground reports",
      icon: CheckCircle,
      trend: "94% avg confidence",
    },
    {
      label: "Data Feeds",
      value: `${activeSources}/${totalSources}`,
      unit: "",
      desc: "IMD, CWC, NCS, FIRMS, ISRO",
      icon: Database,
      trend: "100% telemetry uptime",
    },
  ];

  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {items.map((item, i) => {
        const Icon = item.icon;
        return (
          <div
            key={i}
            onClick={item.onClick}
            className={`luxury-lightning-card stagger-${i + 1} group relative flex flex-col justify-between p-3.5 rounded-2xl border transition-all text-black select-none backdrop-blur-md ${
              item.onClick ? "cursor-pointer hover:scale-[1.02] active:scale-95" : ""
            } ${
              item.isCritical
                ? "border-[#8A2B18]/70 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/40 to-[#8A2B18]/25 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.15)]"
                : "border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.15)] hover:border-black/45"
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] font-black uppercase text-black truncate">
                {item.label}
              </span>
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg shadow-2xs ${
                  item.isCritical
                    ? "bg-red-700 text-white"
                    : "bg-black text-[#E8C89A]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </div>
            </div>

            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-black text-black">
                {item.value}
              </span>
              {item.unit && (
                <span className="text-xs font-bold text-black/75">{item.unit}</span>
              )}
            </div>

            <p className="mt-1 text-[10px] text-black font-bold truncate">
              {item.desc}
            </p>
          </div>
        );
      })}
    </div>
  );
}

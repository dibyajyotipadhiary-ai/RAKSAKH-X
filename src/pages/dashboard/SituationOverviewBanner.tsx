import * as React from "react";
import { ShieldAlert, ArrowRight, Waves, Flame, Activity, CloudRain } from "lucide-react";

interface SituationOverviewBannerProps {
  title?: string;
  summary?: string;
  onFocusCriticalAlerts?: () => void;
  onFocusStateTable?: () => void;
}

export function SituationOverviewBanner({
  title,
  summary,
  onFocusCriticalAlerts,
  onFocusStateTable,
}: SituationOverviewBannerProps) {
  return (
    <div
      className="luxury-lightning-panel relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 sm:p-5 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] select-none text-black"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between z-10">
        {/* Left summary details */}
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-700 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              EOC EMERGENCY ADVISORY ACTIVE
            </span>
            <span className="text-[11px] font-black text-black">Issued by NDMA Operations Cell</span>
          </div>

          <h2 className="text-base sm:text-lg font-black tracking-tight text-black uppercase">
            {title || "Multi-Hazard Monsoon Response & Severe Cyclone Watch"}
          </h2>

          <p className="text-xs text-black font-bold leading-relaxed">
            {summary || (
              <>
                Severe Cyclonic Storm <strong className="text-black font-black">REMAL</strong> is active in coastal West Bengal & Odisha. River flood discharge in Mahanadi & Yamuna basins monitored. High alert maintained in <strong className="text-black font-black">Chamoli, Uttarakhand</strong>.
              </>
            )}
          </p>

          {/* Quick hazard category pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-black/25 bg-black/10 px-2.5 py-1 text-[11px] font-black text-black shadow-inner">
              <CloudRain className="h-3.5 w-3.5 text-black stroke-[2.5]" aria-hidden="true" />
              <span>West Bengal & Odisha Cyclone</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-black/25 bg-black/10 px-2.5 py-1 text-[11px] font-black text-black shadow-inner">
              <Waves className="h-3.5 w-3.5 text-black stroke-[2.5]" aria-hidden="true" />
              <span>Yamuna River Flood (Delhi)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-black/25 bg-black/10 px-2.5 py-1 text-[11px] font-black text-black shadow-inner">
              <Activity className="h-3.5 w-3.5 text-black stroke-[2.5]" aria-hidden="true" />
              <span>Assam M5.4 Earthquake</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-black/25 bg-black/10 px-2.5 py-1 text-[11px] font-black text-black shadow-inner">
              <Flame className="h-3.5 w-3.5 text-black stroke-[2.5]" aria-hidden="true" />
              <span>Rajasthan Extreme Heat 48.5°C</span>
            </span>
          </div>
        </div>

        {/* Right CTA actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onFocusCriticalAlerts}
            className="flex items-center gap-2 rounded-xl border border-red-800 bg-red-700 hover:bg-red-800 px-4 py-2 text-xs font-black text-white shadow-md shadow-red-700/30 active:scale-95 transition-all cursor-pointer"
          >
            <ShieldAlert className="h-4 w-4 text-white" aria-hidden="true" />
            <span>View Critical Alerts</span>
          </button>
          <button
            type="button"
            onClick={onFocusStateTable}
            className="flex items-center gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 px-3.5 py-2 text-xs font-black text-black shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            <span>State Risk Table</span>
            <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

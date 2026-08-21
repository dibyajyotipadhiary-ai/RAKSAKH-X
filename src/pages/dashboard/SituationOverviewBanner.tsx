import { ShieldAlert, AlertTriangle, ArrowRight, Waves, Flame, Activity, CloudRain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
    <div className="relative overflow-hidden rounded-3xl liquid-glass border border-severity-critical/40 p-5 sm:p-6 shadow-2xl">
      {/* Decorative pulse background glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-severity-critical/15 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between z-10">
        {/* Left summary details */}
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="critical" dot className="font-black tracking-wider">
              EOC EMERGENCY ADVISORY ACTIVE
            </Badge>
            <span className="text-xs font-black text-black">Issued by NDMA Operations Cell</span>
          </div>

          <h2 className="text-lg font-black tracking-tight text-black sm:text-xl">
            {title || "Multi-Hazard Monsoon Response & Severe Cyclone Watch"}
          </h2>

          <p className="text-xs sm:text-sm text-black font-bold leading-relaxed">
            {summary || (
              <>
                Severe Cyclonic Storm <strong className="text-black font-black">REMAL</strong> is making landfall in coastal West Bengal (120 kmph winds). Yamuna river flood level in Delhi has crossed <strong className="text-black font-black">+1.8m above danger level</strong>. High alert maintained in <strong className="text-black font-black">Chamoli, Uttarakhand</strong> following proglacial lake volume surge.
              </>
            )}
          </p>

          {/* Quick hazard category pills — Gold-Plated Metallic Tactile Pills */}
          <div className="flex flex-wrap gap-2 pt-1.5">
            <span className="rakshak-gold-alert-card inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold text-[#111111] border border-[#85431E]/40 shadow-xs">
              <span className="relative z-10 flex items-center gap-1.5">
                <CloudRain className="h-3.5 w-3.5 text-[#7F1D1D]" aria-hidden="true" />
                <span>West Bengal & Odisha Cyclone</span>
              </span>
            </span>
            <span className="rakshak-gold-alert-card inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold text-[#111111] border border-[#85431E]/40 shadow-xs">
              <span className="relative z-10 flex items-center gap-1.5">
                <Waves className="h-3.5 w-3.5 text-[#14532D]" aria-hidden="true" />
                <span>Yamuna River Flood (Delhi)</span>
              </span>
            </span>
            <span className="rakshak-gold-alert-card inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold text-[#111111] border border-[#85431E]/40 shadow-xs">
              <span className="relative z-10 flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-[#85431E]" aria-hidden="true" />
                <span>Assam M5.4 Earthquake</span>
              </span>
            </span>
            <span className="rakshak-gold-alert-card inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold text-[#111111] border border-[#85431E]/40 shadow-xs">
              <span className="relative z-10 flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-[#7F1D1D]" aria-hidden="true" />
                <span>Rajasthan Extreme Heat 48.5°C</span>
              </span>
            </span>
          </div>
        </div>

        {/* Right CTA actions */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button variant="destructive" size="default" onClick={onFocusCriticalAlerts} className="gap-2 shadow-lg shadow-severity-critical/25">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            View 8 Critical Alerts
          </Button>
          <Button variant="outline" size="default" onClick={onFocusStateTable} className="gap-2">
            State Risk Table
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}


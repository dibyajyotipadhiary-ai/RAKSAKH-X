import * as React from "react";
import { Building2, Waves, Zap, Radio, Truck, Hospital, AlertCircle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import type { InfraSectorStatus } from "@/data/mockDashboardData";

interface InfrastructureExposureSectionProps {
  sectors: InfraSectorStatus[];
}

const SECTOR_ICONS: Record<string, React.ElementType> = {
  Waves: Waves,
  Zap: Zap,
  Radio: Radio,
  Truck: Truck,
  Hospital: Hospital,
};

export function InfrastructureExposureSection({ sectors = [] }: InfrastructureExposureSectionProps) {
  const safeSectors = Array.isArray(sectors) ? sectors.filter(Boolean) : [];

  return (
    <Card className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
      <CardHeader className="border-b border-border/60 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2E120D] text-[#D39858] border border-[#85431E]/50 shadow-sm">
            <Building2 className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-base sm:text-lg font-black tracking-tight text-foreground">Critical Infrastructure Status</CardTitle>
            <CardDescription className="text-xs font-medium">
              National asset monitoring grid — Dams, Power, Telecom, Highways, and Emergency Health Hubs
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-4">
        {safeSectors.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Infrastructure telemetry synchronizing...
          </div>
        ) : (
          safeSectors.map((sec) => {
            const Icon = (sec.icon && SECTOR_ICONS[sec.icon]) ? SECTOR_ICONS[sec.icon] : Building2;

          return (
            <div
              key={sec.sector}
              className="rakshak-gold-alert-card flex flex-col gap-2.5 rounded-2xl p-4 shadow-sm"
            >
              {/* Header row */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E120D] border border-[#85431E]/50 text-[#D39858] shadow-sm">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-[#111111]">{sec.sector}</h4>
                    <p className="text-[10px] text-[#2E120D] font-bold">
                      Monitored Assets: <span className="font-mono font-black text-[#111111]">{sec.totalMonitored}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  {sec.criticalCount > 0 && (
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-white bg-[#7F1D1D] px-2 py-0.5 rounded-full border border-[#991B1B] shadow-xs text-[10px]">
                      <AlertCircle className="h-3 w-3 text-red-300" />
                      {sec.criticalCount} Critical Alert
                    </span>
                  )}
                  <StatusBadge
                    status={sec.criticalCount > 0 ? "degraded" : "operational"}
                    showIcon
                  />
                </div>
              </div>

              {/* Progress bar */}
              <div className="relative z-10 mt-1">
                <ProgressBar
                  value={sec.operationalPct}
                  showLabel
                  label={`Operational Availability: ${sec.operationalPct}%`}
                  variant={sec.operationalPct >= 95 ? "success" : "warning"}
                  size="sm"
                />
              </div>

              {/* Status details text */}
              <p className="relative z-10 text-[11px] text-[#2E120D] leading-relaxed bg-[#BA7B3C]/15 px-3 py-2 rounded-xl border border-[#85431E]/30 font-semibold">
                <strong className="text-[#111111]"><span className="text-[#14532D] font-bold live-text">Live</span> Note:</strong> {sec.statusText}
              </p>
            </div>
          );
        })
      )}
      </CardContent>
    </Card>
  );
}


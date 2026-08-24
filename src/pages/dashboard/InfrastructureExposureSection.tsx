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
    <Card
      className="relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      <CardHeader className="relative z-10 border-b border-black/20 pb-3 pt-3 px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs border border-black/30">
            <Building2 className="h-4.5 w-4.5 text-[#E8C89A]" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-base sm:text-lg font-black tracking-tight text-black uppercase">
              Critical Infrastructure Status
            </CardTitle>
            <CardDescription className="text-xs font-bold text-black">
              National asset monitoring grid — Dams, Power, Telecom, Highways, and Emergency Health Hubs
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 p-3 sm:p-4 space-y-3">
        {safeSectors.length === 0 ? (
          <div className="py-6 text-center text-xs font-bold text-black">
            Infrastructure telemetry synchronizing...
          </div>
        ) : (
          safeSectors.map((sec) => {
            const Icon = (sec.icon && SECTOR_ICONS[sec.icon]) ? SECTOR_ICONS[sec.icon] : Building2;

            return (
              <div
                key={sec.sector}
                className="flex flex-col gap-2 rounded-2xl p-3.5 border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md text-black"
              >
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-black">{sec.sector}</h4>
                      <p className="text-[10px] text-black font-bold">
                        Monitored Assets: <span className="font-mono font-black text-black">{sec.totalMonitored}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    {sec.criticalCount > 0 && (
                      <span className="inline-flex items-center gap-1 font-mono font-black text-white bg-red-700 px-2 py-0.5 rounded-full shadow-2xs text-[10px]">
                        <AlertCircle className="h-3 w-3 stroke-[2.5]" />
                        {sec.criticalCount} Critical
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-black/12 text-black border border-black/25 shadow-inner">
                      {sec.operationalPct}% Uptime
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-0.5">
                  <ProgressBar
                    value={sec.operationalPct}
                    showLabel
                    label={`Operational: ${sec.operationalPct}%`}
                    size="sm"
                  />
                </div>

                {/* Status details text */}
                <p className="text-[10.5px] text-black leading-relaxed bg-black/10 px-3 py-2 rounded-xl border border-black/20 font-bold shadow-inner">
                  <strong className="font-black">Live Note:</strong> {sec.statusText}
                </p>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

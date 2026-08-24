import * as React from "react";
import { Users, MapPin, ShieldCheck } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ConfidenceMeter } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import type { CrowdReportItem } from "@/data/mockDashboardData";

interface CrowdReportsSectionProps {
  reports: CrowdReportItem[];
  onViewAll?: () => void;
}

export function CrowdReportsSection({ reports = [], onViewAll }: CrowdReportsSectionProps) {
  const safeReports = Array.isArray(reports) ? reports.filter(Boolean) : [];

  return (
    <Card
      className="relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      <CardHeader className="relative z-10 border-b border-black/20 pb-3 pt-3 px-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs border border-black/30">
              <Users className="h-4.5 w-4.5 text-[#E8C89A]" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight text-black uppercase">
                Verified Field Reports
              </CardTitle>
              <CardDescription className="text-xs font-bold text-black">
                Real-time crowdsourced updates from Aapda Mitra volunteers & responders
              </CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="xs"
            onClick={onViewAll}
            className="text-xs font-black rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black hover:brightness-105 shadow-xs cursor-pointer"
          >
            View All ({safeReports.length})
          </Button>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 p-3 sm:p-4 space-y-2.5">
        {safeReports.length === 0 ? (
          <div className="py-6 text-center text-xs text-black font-bold">
            No active citizen hazard reports filed in current sector.
          </div>
        ) : (
          safeReports.map((report) => (
            <div
              key={report.id || `report-${Math.random()}`}
              className="group flex flex-col gap-2 rounded-2xl p-3.5 border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md hover:scale-[1.01] transition-all text-black"
            >
              {/* Header info */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 rounded-full bg-emerald-800 px-2 py-0.5 text-[9px] font-black text-white shadow-2xs">
                    <ShieldCheck className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                    VERIFIED
                  </span>
                  <span className="font-mono text-[10px] font-black text-black bg-black/12 px-1.5 py-0.5 rounded border border-black/20">
                    {report.id || "REP"}
                  </span>
                  <span className="text-[10px] text-black font-black">• {report.reporterRole || "Citizen Responder"}</span>
                </div>
                <span className="text-[10px] font-mono text-black font-bold">{report.timestamp || "Recent"}</span>
              </div>

              {/* Title */}
              <p className="text-xs font-black text-black leading-snug">
                {report.title || "Field Observation"}
              </p>

              {/* Location & Confidence bar */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pt-1.5 border-t border-black/20">
                <div className="flex items-center gap-1.5 text-xs text-black font-bold">
                  <MapPin className="h-3.5 w-3.5 text-black shrink-0 stroke-[2.5]" aria-hidden="true" />
                  <span>{report.location || "Local District"}</span>
                  {report.state && <span className="text-black font-bold">({report.state})</span>}
                </div>

                <div className="w-full sm:w-44">
                  <ConfidenceMeter value={report.confidenceScore ?? 85} size="sm" showValue={true} />
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

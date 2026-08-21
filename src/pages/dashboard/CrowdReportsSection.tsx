import * as React from "react";
import { Users, CheckCircle2, MapPin, Image, Clock, ShieldCheck } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ConfidenceMeter } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CrowdReportItem } from "@/data/mockDashboardData";

interface CrowdReportsSectionProps {
  reports: CrowdReportItem[];
  onViewAll?: () => void;
}

export function CrowdReportsSection({ reports = [], onViewAll }: CrowdReportsSectionProps) {
  const safeReports = Array.isArray(reports) ? reports.filter(Boolean) : [];

  return (
    <Card className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
      <CardHeader className="border-b border-border/60 pb-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Users className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight">Verified Field Reports</CardTitle>
              <CardDescription className="text-xs font-medium">
                Real-time crowdsourced updates from Aapda Mitra volunteers & responders
              </CardDescription>
            </div>
          </div>
          <Button variant="ghost" size="xs" onClick={onViewAll} className="text-xs font-bold rounded-lg hover:bg-white/10">
            View All ({safeReports.length})
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-3">
        {safeReports.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#2E120D] font-bold">
            No active citizen hazard reports filed in current sector.
          </div>
        ) : (
          safeReports.map((report) => (
            <div
              key={report.id || `report-${Math.random()}`}
              className="rakshak-gold-alert-card group flex flex-col gap-2.5 rounded-2xl p-4 shadow-sm"
            >
              {/* Header info */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 rounded-full border border-[#166534] bg-[#14532D] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    VERIFIED
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#111111] bg-black/10 border border-black/20 px-1.5 py-0.2 rounded-md">
                    {report.id || "REP"}
                  </span>
                  <span className="text-[10px] text-[#2E120D] font-bold">• {report.reporterRole || "Citizen Responder"}</span>
                </div>
                <span className="text-[10px] font-mono text-[#34150F] font-bold">{report.timestamp || "Recent"}</span>
              </div>

              {/* Title in Deep Charcoal */}
              <p className="relative z-10 text-xs sm:text-sm font-bold text-[#111111] leading-snug">
                {report.title || "Field Observation"}
              </p>

              {/* Location & Confidence bar */}
              <div className="relative z-10 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pt-1 border-t border-[#85431E]/20">
                <div className="flex items-center gap-1.5 text-xs text-[#2E120D]">
                  <MapPin className="h-3.5 w-3.5 text-[#85431E]" aria-hidden="true" />
                  <span className="font-bold text-[#111111]">{report.location || "Local District"}</span>
                  {report.state && <span className="font-semibold text-[#34150F]">({report.state})</span>}
                </div>

                <div className="w-full sm:w-48">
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


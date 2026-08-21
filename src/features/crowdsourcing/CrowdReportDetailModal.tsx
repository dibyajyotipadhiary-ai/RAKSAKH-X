import * as React from "react";
import {
  ShieldCheck,
  MapPin,
  Navigation,
  ThumbsUp,
  Clock,
  User,
  CheckCircle2,
  Image,
  ExternalLink,
  AlertTriangle,
  Users,
  Radio,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { SeverityBadge } from "@/components/ui/badge";
import { ConfidenceMeter } from "@/components/ui/progress";
import type { CrowdReportItem } from "./types";

interface CrowdReportDetailModalProps {
  report: CrowdReportItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpvote?: (id: string) => void;
}

export function CrowdReportDetailModal({
  report,
  open,
  onOpenChange,
  onUpvote,
}: CrowdReportDetailModalProps) {
  if (!report) return null;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={report.title}
      description={`Disaster Intelligence Record • ${report.id} • ${report.reportType || report.reporterRole}`}
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-[#14532D] bg-[#14532D]/15 border border-[#166534]/30 px-2 py-0.5 rounded-full uppercase tracking-wider text-[10px]">
              Status: {report.status.replace("_", " ")}
            </span>
            <span className="text-[#85431E]">•</span>
            <span className="font-mono font-bold text-[#451A03]">{report.upvotes} Community Upvotes</span>
          </div>

          <div className="flex items-center gap-2">
            {onUpvote && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onUpvote(report.id)}
                className="gap-1.5 text-xs text-[#2E120D] border-[#85431E]/40 hover:bg-[#85431E]/15 font-bold"
              >
                <ThumbsUp className="h-3.5 w-3.5 text-[#85431E]" />
                Upvote ({report.upvotes})
              </Button>
            )}
            <Button
              variant="default"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="crowd-inspect-btn text-xs font-bold px-4"
            >
              Close
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4 text-[#111111]">
        {/* Top badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SeverityBadge severity={report.severity} />
            <span className="rounded-lg bg-[#85431E]/15 border border-[#85431E]/30 px-2.5 py-0.5 text-xs font-black text-[#85431E] uppercase tracking-wider">
              {report.hazardTypeDisplay || report.category.replace("_", " ")}
            </span>
          </div>
          <span className="font-mono text-xs font-bold text-[#451A03]">{report.timestamp}</span>
        </div>

        {/* Location & GPS */}
        <div className="rounded-xl border border-[#85431E]/45 bg-[#85431E]/18 p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-black text-[#111111]">
              <MapPin className="h-4 w-4 text-[#85431E] shrink-0" />
              {report.location}
            </span>
            <span className="font-bold text-[#34150F]">{report.district}, {report.state}</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#451A03] pt-1.5 border-t border-[#85431E]/25">
            <span>GPS Coordinates:</span>
            <span className="text-[#111111]">{report.coordinates.lat}°N, {report.coordinates.lng}°E</span>
          </div>
        </div>

        {/* Affected & Condition details */}
        {(report.affectedInfo || report.condition) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {report.affectedInfo && (
              <div className="p-3 rounded-xl border border-[#85431E]/40 bg-[#85431E]/18">
                <span className="text-[10px] font-mono font-bold text-[#85431E] uppercase tracking-wider block">
                  Impact / Affected Scope
                </span>
                <span className="font-black text-[#111111] text-sm mt-0.5 block flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-[#85431E]" />
                  {report.affectedInfo}
                </span>
              </div>
            )}
            {report.condition && (
              <div className="p-3 rounded-xl border border-[#166534]/40 bg-[#14532D]/18">
                <span className="text-[10px] font-mono font-bold text-[#14532D] uppercase tracking-wider block">
                  Observed Physical Condition
                </span>
                <span className="font-black text-[#14532D] text-sm mt-0.5 block flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#166534]" />
                  {report.condition}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Full description */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#85431E]">
            Field Observation Summary
          </p>
          <div className="text-xs text-[#2E120D] leading-relaxed font-bold bg-[#85431E]/18 p-3.5 rounded-xl border border-[#85431E]/35 shadow-inner">
            {report.description}
          </div>
        </div>

        {/* Media Attachments Gallery */}
        {report.media && report.media.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#85431E] flex items-center gap-1">
              <Image className="h-3.5 w-3.5 text-[#85431E]" />
              Attached Field Evidence ({report.media.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {report.media.map((item) => (
                <div key={item.id} className="relative overflow-hidden rounded-xl border border-[#85431E]/40 bg-black/30">
                  <img src={item.url} alt={item.caption ?? "Field Proof"} className="h-40 w-full object-cover" />
                  {item.caption && (
                    <div className="absolute inset-x-0 bottom-0 bg-black/85 p-2 text-[10.5px] font-semibold text-white truncate">
                      {item.caption}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Intelligence Source & Credibility */}
        <div className="rounded-xl border border-[#85431E]/45 bg-[#85431E]/18 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#2E120D]">Intelligence Source: <strong>{report.reportType || report.reporterRole}</strong></span>
            <span className="font-mono font-black text-[#85431E]">{report.confidenceScore || report.reporterReliabilityPct}% Verification Index</span>
          </div>
          <ConfidenceMeter value={report.confidenceScore || report.reporterReliabilityPct} />
        </div>
      </div>
    </Modal>
  );
}


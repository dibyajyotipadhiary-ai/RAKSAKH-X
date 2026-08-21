import * as React from "react";
import {
  MapPin,
  ThumbsUp,
  ShieldCheck,
  Clock,
  Eye,
  Image,
  Waves,
  Flame,
  Activity,
  Construction,
  Building,
  AlertTriangle,
  CloudRain,
  Zap,
  HelpCircle,
  Users,
  Radio,
  Sparkles,
  Navigation,
} from "lucide-react";
import { SeverityBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfidenceMeter } from "@/components/ui/progress";
import type { CrowdReportItem, CrowdReportCategory, CrowdReportStatus } from "./types";

const CATEGORY_ICONS: Record<CrowdReportCategory, React.ElementType> = {
  flood: Waves,
  fire: Flame,
  earthquake: Activity,
  road_blockage: Construction,
  building_damage: Building,
  bridge_damage: Construction,
  landslide: AlertTriangle,
  cyclone_damage: CloudRain,
  power_failure: Zap,
  other: HelpCircle,
};

const STATUS_CONFIG: Record<CrowdReportStatus, { label: string; badgeCls: string; dotCls: string }> = {
  verified: {
    label: "VERIFIED",
    badgeCls: "bg-[#14532D]/15 text-[#14532D] border-[#166534]/50 font-black",
    dotCls: "bg-[#166534]",
  },
  under_review: {
    label: "UNDER REVIEW",
    badgeCls: "bg-[#1E3A8A]/15 text-[#1E3A8A] border-[#1E3A8A]/40 font-bold",
    dotCls: "bg-[#1E3A8A]",
  },
  pending: {
    label: "PENDING",
    badgeCls: "bg-[#78350F]/15 text-[#78350F] border-[#92400E]/40 font-bold",
    dotCls: "bg-[#92400E]",
  },
  rejected: {
    label: "REJECTED",
    badgeCls: "bg-[#991B1B]/15 text-[#991B1B] border-[#991B1B]/40 font-bold",
    dotCls: "bg-[#991B1B]",
  },
  expired: {
    label: "EXPIRED",
    badgeCls: "bg-black/10 text-[#451A03] border-black/20 font-bold",
    dotCls: "bg-[#451A03]",
  },
};

import { useUserLocation, calculateHaversineKm, calculateBearingDirection } from "@/hooks/useUserLocation";

interface CrowdReportCardProps {
  report: CrowdReportItem;
  onSelect: (report: CrowdReportItem) => void;
  onUpvote?: (id: string) => void;
  onContextMenu?: (report: CrowdReportItem, pos: { x: number; y: number }) => void;
}

export function CrowdReportCard({
  report,
  onSelect,
  onUpvote,
  onContextMenu,
}: CrowdReportCardProps) {
  const userLocation = useUserLocation();
  const Icon = CATEGORY_ICONS[report.category] ?? Waves;
  const statusCfg = STATUS_CONFIG[report.status] ?? STATUS_CONFIG.verified;

  const distanceKm =
    userLocation.coords && report.coordinates?.lat && report.coordinates?.lng
      ? calculateHaversineKm(
          userLocation.coords.latitude,
          userLocation.coords.longitude,
          report.coordinates.lat,
          report.coordinates.lng
        )
      : null;

  const bearing =
    userLocation.coords && report.coordinates?.lat && report.coordinates?.lng
      ? calculateBearingDirection(
          userLocation.coords.latitude,
          userLocation.coords.longitude,
          report.coordinates.lat,
          report.coordinates.lng
        )
      : null;

  const handleContextMenu = (e: React.MouseEvent) => {
    if (onContextMenu) {
      e.preventDefault();
      onContextMenu(report, { x: e.clientX, y: e.clientY });
    }
  };

  return (
    <div
      onContextMenu={handleContextMenu}
      className="crowd-gold-card animate-lightning flex flex-col justify-between p-4 sm:p-5 cursor-default select-none"
    >
      <div>
        {/* Header Status & Severity Row */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SeverityBadge severity={report.severity} size="sm" />
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[9.5px] uppercase tracking-wider ${statusCfg.badgeCls}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusCfg.dotCls}`} />
              {statusCfg.label}
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold text-[#451A03]">{report.timestamp}</span>
        </div>

        {/* Title & Category Icon */}
        <div className="relative z-10 mt-3.5 flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#85431E]/15 text-[#85431E] border border-[#85431E]/30 shadow-xs">
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3
              onClick={() => onSelect(report)}
              className="text-sm font-black text-[#111111] hover:text-[#85431E] transition-colors cursor-pointer leading-snug tracking-tight"
            >
              {report.title}
            </h3>
            <div className="mt-0.5 text-xs text-[#34150F] font-bold flex flex-wrap items-center gap-1.5">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#85431E] shrink-0" />
                <span>{report.location}</span>
              </span>
              {typeof distanceKm === "number" && (
                <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-black text-[#14532D] bg-[#14532D]/15 border border-[#166534]/30 px-2 py-0.5 rounded-md">
                  <Navigation className="h-3 w-3 text-[#166534]" />
                  {distanceKm.toFixed(1)} km {bearing || ""}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="relative z-10 mt-3 text-xs text-[#2E120D] leading-relaxed font-medium line-clamp-2">
          {report.description}
        </p>

        {/* Affected & Condition Info Pills (if present) */}
        {(report.affectedInfo || report.condition) && (
          <div className="relative z-10 mt-3 flex flex-wrap items-center gap-1.5">
            {report.affectedInfo && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#85431E]/20 border border-[#85431E]/40 px-2 py-0.5 text-[10px] font-black text-[#2E120D]">
                <Users className="h-3 w-3 text-[#85431E]" />
                {report.affectedInfo}
              </span>
            )}
            {report.condition && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#14532D]/20 border border-[#166534]/40 px-2 py-0.5 text-[10px] font-black text-[#14532D]">
                <ShieldCheck className="h-3 w-3 text-[#166534]" />
                {report.condition}
              </span>
            )}
          </div>
        )}

        {/* Source & Confidence Meter */}
        <div className="relative z-10 mt-3.5 rounded-xl border border-[#85431E]/40 bg-[#85431E]/18 p-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#2E120D] font-bold">
              Source: <strong className="text-[#111111]">{report.reportType || report.reporterRole}</strong>
            </span>
            <span className="font-mono font-black text-[#85431E]">{report.confidenceScore || report.reporterReliabilityPct}% Confidence</span>
          </div>
          <ConfidenceMeter value={report.confidenceScore || report.reporterReliabilityPct} size="sm" showValue={false} />
        </div>
      </div>

      {/* Footer Upvote & Inspect Button */}
      <div className="relative z-10 mt-4 pt-3 border-t border-[#85431E]/25 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[#2E120D]">
          {report.media && report.media.length > 0 && (
            <span className="flex items-center gap-1 text-[#85431E] font-black text-[11px]">
              <Image className="h-3.5 w-3.5" />
              {report.media.length} proof
            </span>
          )}
          {onUpvote && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUpvote(report.id);
              }}
              className="inline-flex items-center gap-1 text-xs font-black text-[#34150F] hover:text-[#111111] bg-[#85431E]/18 hover:bg-[#85431E]/30 border border-[#85431E]/35 px-2.5 py-1 rounded-lg transition-all"
            >
              <ThumbsUp className="h-3 w-3 text-[#85431E]" />
              <span>{report.upvotes}</span>
            </button>
          )}
        </div>

        <Button
          variant="default"
          size="sm"
          onClick={() => onSelect(report)}
          className="crowd-inspect-btn gap-1.5 text-xs font-black tracking-wider uppercase h-8 px-3.5 rounded-xl"
        >
          <Eye className="h-3.5 w-3.5" />
          INSPECT
        </Button>
      </div>
    </div>
  );
}


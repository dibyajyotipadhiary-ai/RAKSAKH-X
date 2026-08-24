import * as React from "react";
import { Link } from "react-router-dom";
import {
  ShieldAlert, AlertTriangle, CloudRain, Waves, Activity, Flame,
  MapPin, Users, Clock, Eye, CheckSquare, Square, ExternalLink,
  ShieldCheck, ArrowUpRight, Navigation,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { SeverityBadge, ConfidenceBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/utils";
import { getDataFreshness } from "@/utils";
import { calculateHaversineKm, type UserCoordinates } from "@/hooks/useUserLocation";
import type { DetailedAlert, AlertManagementStatus } from "./types";
import type { HazardType } from "@/types";

const HAZARD_ICONS: Record<HazardType, React.ElementType> = {
  cyclone: CloudRain,
  flood: Waves,
  earthquake: Activity,
  landslide: AlertTriangle,
  heatwave: Flame,
  fire: Flame,
  tsunami: Waves,
  drought: Flame,
  industrial: ShieldAlert,
  biological: ShieldAlert,
  chemical: ShieldAlert,
  other: AlertTriangle,
};

const STATUS_BADGE_STYLE: Record<AlertManagementStatus, { label: string; cls: string }> = {
  new:       { label: "New",       cls: "bg-blue-500/10 text-blue-400 border-blue-500/30" },
  active:    { label: "Active",    cls: "bg-amber-500/10 text-amber-400 border-amber-500/30" },
  updated:   { label: "Updated",   cls: "bg-purple-500/10 text-purple-400 border-purple-500/30" },
  escalated: { label: "Escalated", cls: "bg-red-500/20 text-red-400 border-red-500/40 animate-pulse" },
  resolved:  { label: "Resolved",  cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" },
  expired:   { label: "Expired",   cls: "bg-muted text-muted-foreground border-border" },
};

interface AlertCardProps {
  alert: DetailedAlert;
  selectedForMerge?: boolean;
  onToggleMergeSelect?: (id: string) => void;
  showMergeCheckbox?: boolean;
  userCoords?: UserCoordinates | null;
}

export function AlertCard({
  alert,
  selectedForMerge,
  onToggleMergeSelect,
  showMergeCheckbox,
  userCoords,
}: AlertCardProps) {
  const HazardIcon = HAZARD_ICONS[alert.hazardType] ?? AlertTriangle;
  const statusConfig = STATUS_BADGE_STYLE[alert.status] ?? STATUS_BADGE_STYLE.active;

  const timestamp = alert.updatedAt || alert.issuedAt;
  const freshness = getDataFreshness(timestamp);

  // Calculate distance from user if coordinates exist
  const distanceKm = React.useMemo(() => {
    if (!userCoords || !alert.coordinates?.lat || !alert.coordinates?.lng) return null;
    return calculateHaversineKm(
      userCoords.latitude,
      userCoords.longitude,
      alert.coordinates.lat,
      alert.coordinates.lng
    );
  }, [userCoords, alert.coordinates]);

  return (
    <Card
      className={`rakshak-gold-alert-card group relative flex flex-col justify-between p-5 transition-all duration-300 rounded-3xl border border-[#85431E]/40 shadow-xl hover:shadow-2xl hover:border-[#85431E]/70 hover:-translate-y-1 ${
        selectedForMerge ? "ring-2 ring-[#85431E]" : ""
      }`}
    >
      <div className="relative z-10">
        {/* Top Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {showMergeCheckbox && (
              <button
                type="button"
                onClick={() => onToggleMergeSelect?.(alert.id)}
                className="text-[#2E120D] hover:text-black transition-colors focus:outline-none p-0.5"
                aria-label={selectedForMerge ? "Deselect for merge" : "Select for merge"}
              >
                {selectedForMerge ? (
                  <CheckSquare className="h-4.5 w-4.5 text-[#111111]" />
                ) : (
                  <Square className="h-4.5 w-4.5 text-[#85431E]" />
                )}
              </button>
            )}

            <SeverityBadge severity={alert.severity} size="sm" />
            <ConfidenceBadge value={alert.confidenceScore} />

            {/* Freshness Tag */}
            <span
              className="rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider border shadow-xs bg-[#BA7B3C]/20 border-[#85431E]/40 text-[#111111]"
            >
              {freshness.label}
            </span>

            {/* Status tag */}
            <span
              className={`rounded-full border border-black/30 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider shadow-xs bg-black text-[#E8C89A]`}
            >
              {statusConfig.label}
            </span>

            {/* Source Provenance tag */}
            {alert.source && (
              <span
                className="rounded-full border border-black/20 px-2 py-0.5 text-[9px] font-mono font-black uppercase tracking-wider shadow-xs bg-black/10 text-black"
              >
                {alert.source === "usgs"
                  ? "USGS SEISMIC"
                  : alert.source === "nasa_eonet"
                  ? "NASA SATELLITE"
                  : alert.source === "gdacs"
                  ? "UN GDACS"
                  : alert.source === "open_meteo"
                  ? "WMO METEO"
                  : alert.source.toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-mono text-black font-bold">
            <span>{alert.id}</span>
            <span>•</span>
            <time className="text-black font-black">{formatRelativeTime(alert.updatedAt)}</time>
          </div>
        </div>

        {/* Distance from User Badge if available */}
        {typeof distanceKm === "number" && (
          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-black/25 bg-black/10 px-2.5 py-1 text-xs font-mono font-black text-black">
            <Navigation className="h-3.5 w-3.5 text-black" />
            <span>{distanceKm.toFixed(1)} km from your location</span>
          </div>
        )}

        {/* Title */}
        <div className="mt-3.5 flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-black border border-black/40 text-[#E8C89A] shadow-md group-hover:scale-105 transition-transform">
            <HazardIcon className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <Link
              to={`/alerts/${alert.id}`}
              className="text-sm sm:text-base font-black text-black hover:text-black/80 transition-colors leading-snug font-serif"
            >
              {alert.title}
            </Link>
            <p className="mt-1 text-xs text-black/80 flex items-center gap-1 font-bold">
              <MapPin className="h-3.5 w-3.5 text-black shrink-0" />
              <span className="font-black text-black">{alert.state}</span>
              <span className="text-black/75 font-bold">({alert.district})</span>
            </p>
          </div>
        </div>

        {/* Coordinates preview */}
        {alert.coordinates?.lat && alert.coordinates?.lng && (
          <div className="mt-2 text-[10px] font-mono text-black/80 font-bold">
            Location: <span className="text-black font-black">{alert.coordinates.lat.toFixed(4)}°N, {alert.coordinates.lng.toFixed(4)}°E</span>
          </div>
        )}

        {/* Summary */}
        <p className="mt-2.5 text-xs text-black/85 line-clamp-2 leading-relaxed font-semibold">
          {alert.summary}
        </p>

        {/* Primary Action snippet */}
        <div className="mt-3 rounded-2xl bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] p-3 border border-black/20 text-[11px] text-black font-bold shadow-inner">
          <strong className="text-black font-black">Action Directive:</strong>{" "}
          <span className="text-black font-semibold">{alert.primaryRecommendedAction}</span>
        </div>
      </div>

      {/* Footer Metrics & Detail Link */}
      <div className="relative z-10 mt-4.5 pt-3.5 border-t border-black/20 bg-black/5 -mx-5 -mb-5 p-4 rounded-b-3xl flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-black font-bold">
          <span className="flex items-center gap-1 font-mono font-black text-black">
            <Users className="h-3.5 w-3.5 text-black" />
            {alert.affectedPopulation}
          </span>
          <span>•</span>
          <span className="font-mono text-black font-bold">{alert.affectedRadiusKm} km</span>
          <span>•</span>
          <span className="text-emerald-900 font-black">{alert.evidenceCount} signals</span>
        </div>

        <div className="flex items-center gap-2">
          {alert.sourceUrl && (
            <Button variant="ghost" size="xs" asChild className="text-[11px] font-black bg-black/10 text-black hover:bg-black/20 border border-black/20 rounded-xl shadow-xs">
              <a href={alert.sourceUrl} target="_blank" rel="noopener noreferrer">
                Source
                <ArrowUpRight className="h-3 w-3 ml-0.5 text-black" />
              </a>
            </Button>
          )}

          <Button variant="outline" size="xs" asChild className="gap-1 text-xs rounded-xl font-black bg-black text-[#E8C89A] hover:bg-black/90 border border-black/40 shadow-md">
            <Link to={`/alerts/${alert.id}`}>
              Full Bulletin
              <ArrowUpRight className="h-3 w-3 text-[#E8C89A]" />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}

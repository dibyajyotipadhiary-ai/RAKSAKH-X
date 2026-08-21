import * as React from "react";
import {
  MapPin,
  Calendar,
  Waves,
  AlertTriangle,
  Users,
  Satellite,
  Clock,
  ExternalLink,
  Eye,
  Navigation,
  ShieldCheck,
  Compass,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { SeverityBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { HistoricalFloodEvent } from "@/services/floodHistoryService";

interface FloodEventCardProps {
  event: HistoricalFloodEvent;
  onSelectEvent: (event: HistoricalFloodEvent) => void;
  onViewOnMap: (event: HistoricalFloodEvent) => void;
}

export function FloodEventCard({ event, onSelectEvent, onViewOnMap }: FloodEventCardProps) {
  const formattedDate = React.useMemo(() => {
    if (!event?.event_date) return "Historical Record";
    try {
      return new Date(event.event_date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return String(event.event_date);
    }
  }, [event?.event_date]);

  const locationDisplay = [event?.city, event?.district, event?.state, event?.country]
    .filter(Boolean)
    .join(", ") || "India Sector";

  const typeLabel = (event?.event_type || "flood").replace(/_/g, " ").toUpperCase();

  return (
    <Card className="rakshak-gold-alert-card archive-photo-card flex flex-col justify-between overflow-hidden rounded-3xl border border-[#85431E]/40 shadow-lg hover:border-[#85431E]/70 transition-all duration-300 group hover:-translate-y-1">
      <div>
        {/* Photo header if available */}
        {event.image_url ? (
          <div className="relative h-48 w-full overflow-hidden bg-black/20">
            <img
              src={event.image_url}
              alt={event.event_name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
              <SeverityBadge severity={event.severity} size="sm" />
              <span className="rounded-full bg-[#14532D] border border-[#166534] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-xs backdrop-blur-md">
                {event.verification_status}
              </span>
            </div>
            <div className="absolute bottom-2 right-3">
              <span className="rounded-md bg-black/80 px-2 py-0.5 text-[9px] font-mono font-bold text-white backdrop-blur-sm border border-white/10">
                Precision: {event.location_precision}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-5 pb-0 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SeverityBadge severity={event.severity} size="sm" />
              <span className="rounded-full bg-[#14532D] border border-[#166534] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-xs">
                {event.verification_status}
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#2E120D] font-bold">
              Precision: {event.location_precision}
            </span>
          </div>
        )}

        <div className="relative z-10 p-5 space-y-3.5">
          {/* Title */}
          <div>
            <h3 className="text-base font-black text-[#111111] transition-colors leading-snug">
              {event.event_name}
            </h3>
            <p className="mt-1 text-xs text-[#2E120D] font-bold line-clamp-2 leading-relaxed">
              {event.description}
            </p>
          </div>

          {/* Key Facts List */}
          <div className="space-y-2 text-xs text-[#2E120D] pt-2 border-t border-[#85431E]/30">
            {/* Location */}
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-[#85431E] shrink-0 mt-0.5" />
              <span className="font-black text-[#111111] leading-tight">{locationDisplay}</span>
            </div>

            {/* Date */}
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-[#85431E] shrink-0" />
              <span className="font-mono font-bold text-[#2E120D] text-[11px]">{formattedDate}</span>
              {event.duration_days && (
                <span className="rounded bg-[#BA7B3C]/20 border border-[#85431E]/30 px-1.5 py-0.2 text-[10px] font-black text-[#111111]">
                  {event.duration_days} days duration
                </span>
              )}
            </div>

            {/* Flood Type */}
            <div className="flex items-center gap-2">
              <Waves className="h-3.5 w-3.5 text-[#85431E] shrink-0" />
              <span className="font-black text-[#111111] text-[11px]">{typeLabel}</span>
              {event.river_name && (
                <span className="text-[11px] text-[#2E120D] font-bold">({event.river_name} Basin)</span>
              )}
            </div>

            {/* Cause */}
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-[#9A3412] shrink-0 mt-0.5" />
              <span className="line-clamp-2 text-[11px] leading-tight text-[#2E120D] font-bold">
                {event.cause}
              </span>
            </div>

            {/* Impact */}
            <div className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-[#7F1D1D] shrink-0" />
              <span className="text-[11px] text-[#2E120D] font-bold">
                {event.affected_population ? (
                  <>
                    <strong className="font-mono text-[#111111] font-black">
                      {typeof event.affected_population === "number"
                        ? event.affected_population.toLocaleString()
                        : event.affected_population}
                    </strong>{" "}
                    people affected (verified)
                  </>
                ) : (
                  <span className="italic text-[#2E120D]/80">Data unavailable from verified source</span>
                )}
              </span>
            </div>

            {/* Evidence & Telemetry */}
            {(event.rainfall_mm || event.river_level_m) && (
              <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10px]">
                {event.rainfall_mm && (
                  <span className="rounded bg-[#BA7B3C]/20 text-[#111111] font-bold border border-[#85431E]/40 px-2 py-0.5">
                    🌧️ {event.rainfall_mm} mm Rain
                  </span>
                )}
                {event.river_level_m && (
                  <span className="rounded bg-[#BA7B3C]/20 text-[#111111] font-bold border border-[#85431E]/40 px-2 py-0.5">
                    📏 {event.river_level_m} m River Peak
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer provenance and actions */}
      <div className="relative z-10 p-5 pt-3 border-t border-[#85431E]/30 bg-[#BA7B3C]/15 space-y-3">
        <div className="flex items-center justify-between text-[10px] text-[#2E120D]">
          <span className="truncate max-w-[200px] font-bold" title={event.source}>
            Source: <strong className="text-[#111111] font-black">{event.source}</strong>
          </span>
          <span className="flex items-center gap-1 font-mono font-bold text-[#111111]">
            <Satellite className="h-3 w-3 text-[#85431E]" />
            {event.confidence_score}% Confidence
          </span>
        </div>

        <div className="w-full">
          <Button
            variant="default"
            size="sm"
            onClick={() => onSelectEvent(event)}
            className="w-full gap-1.5 text-xs font-black rounded-xl !bg-[#111111] !text-white hover:!bg-black !border-black/40 shadow-xs h-9"
          >
            <Eye className="h-4 w-4 text-[#D39858]" />
            <span>Inspect Verified Incident Record</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}

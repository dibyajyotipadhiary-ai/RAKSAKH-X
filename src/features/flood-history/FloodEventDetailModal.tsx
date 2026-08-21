import * as React from "react";
import {
  X,
  MapPin,
  Calendar,
  Waves,
  AlertTriangle,
  Users,
  Building,
  Shield,
  Clock,
  ExternalLink,
  Navigation,
  CheckCircle2,
  Activity,
  ArrowDown,
  CloudRain,
  Satellite,
  Compass,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { SeverityBadge } from "@/components/ui/badge";
import type { HistoricalFloodEvent } from "@/services/floodHistoryService";

interface FloodEventDetailModalProps {
  event: HistoricalFloodEvent | null;
  isOpen: boolean;
  onClose: () => void;
  onViewOnMap?: (event: HistoricalFloodEvent) => void;
}

export function FloodEventDetailModal({
  event,
  isOpen,
  onClose,
}: FloodEventDetailModalProps) {
  if (!event) return null;

  const formattedDate = React.useMemo(() => {
    if (!event?.event_date) return "Historical Record";
    try {
      return new Date(event.event_date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    } catch {
      return String(event.event_date);
    }
  }, [event?.event_date]);

  const locationDisplay = [event?.city, event?.district, event?.state, event?.country]
    .filter(Boolean)
    .join(", ") || "India Sector";

  return (
    <Modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      size="xl"
      title={event.event_name}
    >
      <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-1">
        {/* Photo header if present */}
        {event.image_url && (
          <div className="relative h-64 w-full overflow-hidden rounded-2xl bg-black">
            <img
              src={event.image_url}
              alt={event.event_name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-black/30 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/90">
              <span className="rounded-lg bg-black/70 px-2.5 py-1 backdrop-blur-md">
                📍 {locationDisplay} ({event.location_precision})
              </span>
              {event.image_credit && (
                <span className="rounded-lg bg-black/70 px-2.5 py-1 backdrop-blur-md text-[10px] italic">
                  Credit: {event.image_credit}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Top Badges & Meta */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge severity={event.severity} size="md" />
            <span className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-0.5 text-xs font-black uppercase tracking-wider text-emerald-400">
              {event.verification_status}
            </span>
            <span className="rounded-full bg-primary/20 border border-primary/40 px-3 py-0.5 text-xs font-mono font-bold text-primary">
              {(event.event_type || "flood").replace(/_/g, " ").toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formattedDate}</span>
            {event.duration_days && (
              <span className="rounded bg-muted px-2 py-0.5 font-bold">
                {event.duration_days} Days Active
              </span>
            )}
          </div>
        </div>

        {/* Executive Summary */}
        <div className="space-y-2">
          <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
            Disaster Synopsis & Overview
          </h4>
          <p className="text-sm text-foreground leading-relaxed bg-muted/20 p-4 rounded-2xl border border-border/50">
            {event.description}
          </p>
        </div>

        {/* Causal Analysis */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-wider">
              <AlertTriangle className="h-4 w-4" />
              <span>Causal Trigger & Disaster Mechanism</span>
            </div>
            <p className="text-xs text-foreground font-medium leading-relaxed">
              {event.cause}
            </p>
          </div>

          <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-red-400 text-xs font-black uppercase tracking-wider">
              <Users className="h-4 w-4" />
              <span>Verified Population Exposure</span>
            </div>
            <p className="text-xs text-foreground font-bold leading-relaxed">
              {event.affected_population ? (
                <>
                  <span className="font-mono text-base font-black text-red-400">
                    {typeof event.affected_population === "number"
                      ? event.affected_population.toLocaleString()
                      : event.affected_population}
                  </span>{" "}
                  citizens impacted across {event.district} and adjoining sectors.
                </>
              ) : (
                <span className="italic text-muted-foreground">Data unavailable from verified source</span>
              )}
            </p>
          </div>
        </div>

        {/* Progressive Disaster Progression Timeline */}
        <div className="space-y-3 rounded-2xl border border-border/80 bg-card/60 p-5">
          <h4 className="text-xs font-black uppercase tracking-wider text-primary flex items-center gap-2">
            <Activity className="h-4 w-4" />
            <span>Documented Disaster Progression & Response Timeline</span>
          </h4>

          <div className="space-y-3 pt-2 relative before:absolute before:left-3 before:top-4 before:bottom-4 before:w-0.5 before:bg-border/80">
            {/* 1. Rainfall Trigger */}
            {event.rainfall_details && (
              <div className="flex items-start gap-3 pl-8 relative">
                <div className="absolute left-1.5 top-1 h-3.5 w-3.5 rounded-full bg-sky-500 border-2 border-background" />
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-sky-400 flex items-center gap-1">
                    <CloudRain className="h-3 w-3" /> Step 1: Meteorological Precursor / Rainfall Trigger
                  </span>
                  <p className="text-xs text-muted-foreground">{event.rainfall_details}</p>
                </div>
              </div>
            )}

            {/* 2. River Level Surge */}
            {event.river_gauge_details && (
              <div className="flex items-start gap-3 pl-8 relative">
                <div className="absolute left-1.5 top-1 h-3.5 w-3.5 rounded-full bg-indigo-500 border-2 border-background" />
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-indigo-400 flex items-center gap-1">
                    <Waves className="h-3 w-3" /> Step 2: Hydrological Surge & River Discharge Peak
                  </span>
                  <p className="text-xs text-muted-foreground">{event.river_gauge_details}</p>
                </div>
              </div>
            )}

            {/* 3. Inundation & Infrastructure Impact */}
            {event.infrastructure_impact && (
              <div className="flex items-start gap-3 pl-8 relative">
                <div className="absolute left-1.5 top-1 h-3.5 w-3.5 rounded-full bg-amber-500 border-2 border-background" />
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                    <Building className="h-3 w-3" /> Step 3: Flood Occurrence & Infrastructure Impact
                  </span>
                  <p className="text-xs text-muted-foreground">{event.infrastructure_impact}</p>
                </div>
              </div>
            )}

            {/* 4. Evacuation & Relief */}
            {event.evacuation_details && (
              <div className="flex items-start gap-3 pl-8 relative">
                <div className="absolute left-1.5 top-1 h-3.5 w-3.5 rounded-full bg-purple-500 border-2 border-background" />
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-purple-400 flex items-center gap-1">
                    <Users className="h-3 w-3" /> Step 4: Evacuation & Relief Camp Operations
                  </span>
                  <p className="text-xs text-muted-foreground">{event.evacuation_details}</p>
                </div>
              </div>
            )}

            {/* 5. Government Response */}
            {event.government_response && (
              <div className="flex items-start gap-3 pl-8 relative">
                <div className="absolute left-1.5 top-1 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-background" />
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                    <Shield className="h-3 w-3" /> Step 5: Government / NDRF / SDRF Tactical Operations
                  </span>
                  <p className="text-xs text-muted-foreground">{event.government_response}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Provenance Footer */}
        <div className="rounded-2xl border border-border/60 bg-muted/20 p-4 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-muted-foreground">Authoritative Ingestion Source: </span>
              <strong className="text-foreground">{event.source}</strong>
            </div>
            {event.source_url && (
              <a
                href={event.source_url}
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline flex items-center gap-1 font-bold"
              >
                Official Portal Link <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-2 border-t border-border/40">
            <span>Confidence: {event.confidence_score}% (Multi-Agency Cross-Verification)</span>
            <span>Recorded in National Historical Disaster Register</span>
          </div>
        </div>

        {/* Actions Bottom */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose} className="rounded-xl font-bold">
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}

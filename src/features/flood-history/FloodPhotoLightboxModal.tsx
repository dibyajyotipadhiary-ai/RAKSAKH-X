import * as React from "react";
import {
  X,
  MapPin,
  Calendar,
  Waves,
  AlertTriangle,
  Users,
  ShieldCheck,
  ExternalLink,
  Satellite,
  Compass,
  Download,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { SeverityBadge } from "@/components/ui/badge";
import type { FloodEvidencePhoto } from "@/services/floodHistoryService";

interface FloodPhotoLightboxModalProps {
  photo: FloodEvidencePhoto | null;
  isOpen: boolean;
  onClose: () => void;
  onViewOnMap?: (lat: number, lng: number, name: string) => void;
}

export function FloodPhotoLightboxModal({
  photo,
  isOpen,
  onClose,
  onViewOnMap,
}: FloodPhotoLightboxModalProps) {
  if (!photo) return null;

  const locStr = [photo.city, photo.district, photo.state, photo.country]
    .filter(Boolean)
    .join(", ");

  return (
    <Modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      size="xl"
      title={photo.title}
    >
      <div className="space-y-6 max-h-[85vh] overflow-y-auto pr-1">
        {/* Main High-Res Image View */}
        <div className="relative w-full overflow-hidden rounded-3xl bg-black/90 border border-border/80 shadow-2xl flex items-center justify-center">
          <img
            src={photo.photo_url}
            alt={photo.title}
            className="max-h-[500px] w-full object-contain"
          />
          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
            <SeverityBadge severity={photo.severity} size="md" />
            <span className="rounded-full bg-emerald-500/30 border border-emerald-500/50 px-3 py-0.5 text-xs font-black uppercase tracking-wider text-emerald-300 backdrop-blur-md">
              {photo.verification_status}
            </span>
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/90">
            <span className="rounded-xl bg-black/75 px-3 py-1 backdrop-blur-md border border-white/10 font-mono">
              Precision: {photo.location_precision}
            </span>
            {photo.image_credit && (
              <span className="rounded-xl bg-black/75 px-3 py-1 backdrop-blur-md border border-white/10 text-[10px] italic">
                Photo Credit: {photo.image_credit}
              </span>
            )}
          </div>
        </div>

        {/* Evidence Analysis Details */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Location & Time */}
          <div className="rounded-2xl bg-muted/20 border border-border/60 p-4 space-y-2 text-xs">
            <span className="font-black uppercase tracking-wider text-primary text-[11px]">
              Georeferenced Provenance
            </span>
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 font-bold text-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                {locStr}
              </p>
              {photo.latitude && photo.longitude && (
                <p className="font-mono text-[11px] text-muted-foreground pl-5">
                  Lat: {photo.latitude.toFixed(4)}°, Lng: {photo.longitude.toFixed(4)}° ({photo.location_precision})
                </p>
              )}
              <p className="flex items-center gap-1.5 font-mono text-muted-foreground pt-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>Date: {photo.date_formatted}</span>
              </p>
            </div>
          </div>

          {/* Source & Verification */}
          <div className="rounded-2xl bg-muted/20 border border-border/60 p-4 space-y-2 text-xs">
            <span className="font-black uppercase tracking-wider text-emerald-400 text-[11px]">
              Verification & Confidence
            </span>
            <div className="space-y-1">
              <p className="font-bold text-foreground">
                Source: {photo.source_name}
              </p>
              <p className="font-mono text-[11px] text-primary">
                Confidence: {photo.confidence_level}
              </p>
              {photo.source_url && (
                <a
                  href={photo.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline flex items-center gap-1 font-bold pt-1"
                >
                  View Agency Source <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Event Narrative & Mechanics */}
        <div className="space-y-3 rounded-2xl bg-card/50 border border-border/70 p-4 text-xs">
          <div>
            <span className="font-bold uppercase tracking-wider text-[11px] text-primary">
              Incident Documentation:
            </span>
            <p className="text-foreground/90 leading-relaxed mt-1">{photo.what_happened}</p>
          </div>

          <div className="pt-2 border-t border-border/40">
            <span className="font-bold uppercase tracking-wider text-[11px] text-amber-400">
              Disaster Mechanism:
            </span>
            <p className="text-muted-foreground leading-relaxed mt-1">{photo.cause_mechanism}</p>
          </div>

          {photo.impact_summary && (
            <div className="pt-2 border-t border-border/40">
              <span className="font-bold uppercase tracking-wider text-[11px] text-red-400">
                Documented Impact:
              </span>
              <p className="text-foreground leading-relaxed mt-1 font-medium">{photo.impact_summary}</p>
            </div>
          )}
        </div>

        {/* Progressive Timeline Steps */}
        {photo.timeline_steps && photo.timeline_steps.length > 0 && (
          <div className="rounded-2xl bg-muted/20 border border-border/60 p-4 space-y-2.5">
            <span className="font-black uppercase tracking-wider text-xs text-foreground">
              Documented Event Sequence
            </span>
            <div className="grid gap-2 sm:grid-cols-2">
              {photo.timeline_steps.map((step, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-card/60 border border-border/50 text-xs space-y-0.5">
                  <span className="font-bold text-primary text-[11px]">{step.phase}</span>
                  <p className="text-muted-foreground leading-snug">{step.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose} className="rounded-xl font-bold">
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}

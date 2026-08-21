import * as React from "react";
import {
  Image as ImageIcon,
  MapPin,
  Calendar,
  Waves,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  ZoomIn,
  Satellite,
  Compass,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { SeverityBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FloodEvidencePhoto } from "@/services/floodHistoryService";

interface FloodEvidenceGalleryProps {
  photos: FloodEvidencePhoto[];
  onOpenLightbox: (photo: FloodEvidencePhoto) => void;
  onViewOnMap?: (lat: number, lng: number, name: string) => void;
}

function AnimatedNumber({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = React.useState<number>(0);
  const target = typeof value === "number" && !isNaN(value) ? value : 0;

  React.useEffect(() => {
    let startTime: number | null = null;
    const startValue = displayValue;
    const duration = 800;

    let animId: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startValue + (target - startValue) * easeProgress));
      if (progress < 1) {
        animId = requestAnimationFrame(step);
      }
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [target]);

  return <span>{displayValue}</span>;
}

export function FloodEvidenceGallery({
  photos = [],
  onOpenLightbox,
  onViewOnMap,
}: FloodEvidenceGalleryProps) {
  const safePhotos = Array.isArray(photos) ? photos.filter(Boolean) : [];

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="rakshak-gold-alert-card flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-3xl border border-[#85431E]/40 p-5 shadow-lg">
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#2E120D] text-[#D39858] border border-[#85431E]/50 shadow-md archive-icon-animate">
            <ImageIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight text-[#111111] flex items-center gap-2">
              <span>HISTORICAL FLOOD PHOTO EVIDENCE GALLERY</span>
              <span className="rounded-full bg-[#14532D] px-2.5 py-0.5 text-xs font-black text-white border border-[#166534] shadow-xs">
                <AnimatedNumber value={safePhotos.length} /> Verified Photos
              </span>
            </h2>
            <p className="text-xs text-[#2E120D] font-bold mt-0.5">
              Georeferenced visual documentary evidence of Indian extreme monsoon and flood events with disaster mechanics
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs font-mono font-bold text-[#14532D]">
          <span className="h-2 w-2 rounded-full bg-[#14532D] animate-pulse" />
          <span>Strict Provenance Verified</span>
        </div>
      </div>

      {/* Grid of Photo Evidence Cards */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {safePhotos.map((item, idx) => {
          const locStr = [item?.city, item?.district, item?.state, item?.country]
            .filter(Boolean)
            .join(", ") || "India Region";

          return (
            <Card
              key={item.id}
              className="rakshak-gold-alert-card archive-photo-card archive-stagger-card group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#85431E]/40 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#85431E]/70"
              style={{ animationDelay: `${idx * 45}ms` }}
            >
              <div>
                {/* Photo with Overlay Controls */}
                <div className="relative h-60 w-full overflow-hidden bg-black/40 cursor-pointer" onClick={() => onOpenLightbox(item)}>
                  <img
                    src={item.photo_url}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* Badges Top */}
                  <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                    <SeverityBadge severity={item.severity} size="sm" />
                    <span className="rounded-full bg-[#14532D] border border-[#166534] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-xs backdrop-blur-md">
                      {item.verification_status}
                    </span>
                  </div>

                  {/* Zoom Overlay Trigger */}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-black/80 text-[#D39858] border border-[#85431E]/50 shadow-md">
                      <ZoomIn className="h-4 w-4" />
                    </span>
                  </div>

                  {/* Location Precision Bottom */}
                  <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[10px] font-mono font-bold text-white">
                    <span className="rounded-md bg-black/80 px-2 py-0.5 backdrop-blur-sm border border-white/10">
                      📍 {item.location_precision} Precision
                    </span>
                    <span className="rounded-md bg-black/80 px-2 py-0.5 backdrop-blur-sm border border-white/10 font-black text-[#D39858]">
                      {item.confidence_level}
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="relative z-10 p-5 space-y-4">
                  <div>
                    <span className="font-mono text-[10px] font-bold text-[#2E120D] uppercase tracking-wider">
                      {item.id} • {item.date_formatted}
                    </span>
                    <h3 className="mt-1 text-base font-black text-[#111111] transition-colors leading-snug">
                      {item.title}
                    </h3>
                  </div>

                  {/* Verified Location */}
                  <div className="flex items-start gap-2 rounded-2xl bg-[#BA7B3C]/20 p-2.5 border border-[#85431E]/30 text-xs">
                    <MapPin className="h-4 w-4 text-[#85431E] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-black text-[#111111]">{locStr}</span>
                      {item.latitude && item.longitude && (
                        <p className="font-mono text-[10px] text-[#2E120D] font-bold mt-0.5">
                          GPS: {item.latitude.toFixed(4)}°N, {item.longitude.toFixed(4)}°E
                        </p>
                      )}
                    </div>
                  </div>

                  {/* What Happened */}
                  <div className="space-y-1 text-xs">
                    <span className="font-black uppercase tracking-wider text-[10px] text-[#85431E]">What Happened:</span>
                    <p className="text-[#2E120D] font-bold leading-relaxed">
                      {item.what_happened}
                    </p>
                  </div>

                  {/* Disaster Mechanism */}
                  <div className="space-y-1 text-xs">
                    <span className="font-black uppercase tracking-wider text-[10px] text-[#9A3412]">Disaster Mechanism:</span>
                    <p className="text-[#2E120D] font-bold leading-relaxed">
                      {item.cause_mechanism}
                    </p>
                  </div>

                  {/* Telemetry Chips */}
                  {(item.rainfall_info || item.river_info) && (
                    <div className="space-y-1.5 pt-2 border-t border-[#85431E]/30 font-mono text-[10px]">
                      {item.rainfall_info && (
                        <div className="flex items-center gap-1.5 text-[#111111] font-bold">
                          <span>🌧️ Rainfall:</span>
                          <span className="font-black text-[#111111]">{item.rainfall_info}</span>
                        </div>
                      )}
                      {item.river_info && (
                        <div className="flex items-center gap-1.5 text-[#111111] font-bold">
                          <span>🌊 River Level:</span>
                          <span className="font-black text-[#111111]">{item.river_info}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer */}
              <div className="relative z-10 p-5 pt-3 border-t border-[#85431E]/30 bg-[#BA7B3C]/15 space-y-3">
                <div className="space-y-1 text-[10px] text-[#2E120D]">
                  <div className="flex items-center justify-between font-bold">
                    <span>Source: <strong className="text-[#111111] font-black">{item.source_name}</strong></span>
                    {item.source_url && (
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#85431E] hover:underline flex items-center gap-0.5 font-bold"
                      >
                        Official Source <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>
                  {item.image_credit && (
                    <p className="italic text-[9px] font-bold text-[#2E120D]/90">Photo Credit: {item.image_credit}</p>
                  )}
                </div>

                <div className="w-full">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => onOpenLightbox(item)}
                    className="w-full gap-1.5 text-xs font-black rounded-xl !bg-[#111111] !text-white hover:!bg-black !border-black/40 shadow-xs h-9"
                  >
                    <ZoomIn className="h-4 w-4 text-[#D39858]" />
                    <span>Inspect High-Res Forensic Evidence</span>
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

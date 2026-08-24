import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Waves,
  Calendar,
  MapPin,
  ArrowRight,
  ShieldAlert,
  Image as ImageIcon,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SeverityBadge } from "@/components/ui/badge";
import {
  floodHistoryService,
  type HistoricalFloodEvent,
  type FloodEvidencePhoto,
} from "@/services/floodHistoryService";

export function FloodSituationOverviewSection() {
  const navigate = useNavigate();

  const [recentEvents, setRecentEvents] = React.useState<HistoricalFloodEvent[]>([]);
  const [photos, setPhotos] = React.useState<FloodEvidencePhoto[]>([]);

  React.useEffect(() => {
    let isMounted = true;
    async function loadFloodOverview() {
      try {
        const [eventsRes, photosRes] = await Promise.allSettled([
          floodHistoryService.getEvents({ page_size: 3 }),
          floodHistoryService.getPhotoGallery(),
        ]);

        if (!isMounted) return;

        if (eventsRes.status === "fulfilled" && Array.isArray(eventsRes.value)) {
          setRecentEvents(eventsRes.value.slice(0, 3));
        }
        if (photosRes.status === "fulfilled" && Array.isArray(photosRes.value)) {
          setPhotos(photosRes.value.slice(0, 3));
        }
      } catch (err) {
        console.error("Failed to load flood overview:", err);
      }
    }
    loadFloodOverview();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleFlyToEvent = (lat?: number | null, lng?: number | null, title?: string) => {
    navigate("/flood-history");
  };

  return (
    <Card
      className="luxury-lightning-panel relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      <CardHeader className="relative z-10 border-b border-black/20 pb-3.5 pt-3 px-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] shadow-xs border border-black/30">
              <Waves className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight text-black flex items-center gap-2 uppercase">
                <span>FLOOD SITUATION & HISTORICAL EVIDENCE</span>
                <span className="rounded-full bg-black/12 px-2.5 py-0.5 text-[10px] font-black text-black border border-black/25 shadow-inner">
                  NATIONAL GRID
                </span>
              </CardTitle>
              <CardDescription className="text-xs font-bold text-black">
                Active alerts, highest-risk river basins, rainfall telemetry, and georeferenced photo evidence
              </CardDescription>
            </div>
          </div>

          <Link to="/flood-history">
            <Button
              size="sm"
              className="gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 text-xs font-black text-black shadow-xs active:scale-95 cursor-pointer"
            >
              <span>Full Incident History & Gallery</span>
              <ArrowRight className="h-3.5 w-3.5 text-black stroke-[2.5]" />
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 p-4 sm:p-5 space-y-5">
        {/* Top 3 Verified Photo Evidence Cards Preview */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5 text-black stroke-[2.5]" />
              <span>Verified Photographic Evidence (Recent Inundations)</span>
            </h4>
            <Link to="/flood-history" className="text-[11px] font-black text-black hover:underline flex items-center gap-0.5">
              View Gallery <ArrowRight className="h-3 w-3 stroke-[2.5]" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => handleFlyToEvent(photo.latitude, photo.longitude, photo.title)}
                className="group relative overflow-hidden rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.15)] backdrop-blur-md hover:scale-[1.01] transition-all cursor-pointer p-2.5 text-black"
              >
                <div className="relative h-32 w-full overflow-hidden rounded-xl bg-black/10 border border-black/20">
                  <img
                    src={photo.photo_url}
                    alt={photo.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <span className="rounded-md bg-black/85 text-[#E8C89A] px-2 py-0.5 text-[9px] font-black uppercase shadow-xs">
                      {photo.verification_status}
                    </span>
                  </div>
                  <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[9.5px] text-white font-mono drop-shadow-md font-black">
                    <span>📍 {photo.district}, {photo.state}</span>
                    <span>{photo.event_year}</span>
                  </div>
                </div>

                <div className="mt-2">
                  <h5 className="text-xs font-black text-black line-clamp-1">
                    {photo.title}
                  </h5>
                  <p className="text-[10.5px] text-black font-bold line-clamp-2 mt-0.5 leading-snug">
                    {photo.what_happened}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Split: Recent Major Floods + Risk Overview */}
        <div className="grid gap-3 lg:grid-cols-3 pt-3 border-t border-black/20">
          {/* Recent Major Flood Events */}
          <div className="lg:col-span-2 space-y-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-black stroke-[2.5]" />
              <span>Documented Major Flood Incidents</span>
            </h4>

            <div className="space-y-2">
              {recentEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_12px_rgba(80,40,15,0.12)] backdrop-blur-md p-3 text-black"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-xs text-black">{ev.event_name}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-black font-bold">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-black stroke-[2.5]" />
                        {ev.district}, {ev.state}
                      </span>
                      {ev.rainfall_mm && (
                        <span className="font-mono text-black font-black">🌧️ {ev.rainfall_mm}mm</span>
                      )}
                      {ev.affected_population && (
                        <span className="font-mono text-red-900 font-black">
                          👥 {(ev.affected_population / 1000).toFixed(0)}k Affected
                        </span>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => handleFlyToEvent(ev.latitude, ev.longitude, ev.event_name)}
                    className="gap-1 rounded-xl text-xs font-black shrink-0 self-end sm:self-center border border-black/30 bg-black text-[#E8C89A] hover:bg-black/90 shadow-xs cursor-pointer"
                  >
                    <Waves className="h-3 w-3 text-[#E8C89A]" />
                    <span>Archive Record</span>
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Highest-Risk States & Basin Summary */}
          <div className="space-y-2.5 rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_12px_rgba(80,40,15,0.12)] backdrop-blur-md p-3 text-black">
            <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-black stroke-[2.5]" />
              <span>Highest-Exposure Basins</span>
            </h4>

            <div className="space-y-1.5 text-xs">
              {[
                { name: "Brahmaputra & Barak Basins", state: "Assam", risk: "Critical", status: "Active High Flood Season" },
                { name: "Kosi & Gangetic Reach", state: "Bihar", risk: "Critical", status: "Barrage Surcharge Threat" },
                { name: "Yamuna Upper Plains", state: "Delhi NCR", risk: "High", status: "Monsoon Inundation Prone" },
                { name: "Mahanadi Delta Reach", state: "Odisha", risk: "High", status: "Hirakud Release Monitored" },
              ].map((basin, idx) => (
                <div key={idx} className="p-2.5 rounded-xl border border-black/20 bg-black/10 shadow-inner space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-black text-[11px]">{basin.name}</span>
                    <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded shadow-2xs ${
                      basin.risk === "Critical" ? "bg-red-700 text-white" : "bg-amber-700 text-white"
                    }`}>
                      {basin.risk}
                    </span>
                  </div>
                  <p className="text-[10px] text-black font-bold">{basin.state} • {basin.status}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

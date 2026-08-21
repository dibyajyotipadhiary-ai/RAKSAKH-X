import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Waves,
  Calendar,
  MapPin,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  CloudRain,
  Image as ImageIcon,
  Compass,
  CheckCircle2,
  ExternalLink,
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
  const [loading, setLoading] = React.useState(true);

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
      } finally {
        if (isMounted) setLoading(false);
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
    <Card className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
      <CardHeader className="border-b border-border/60 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <Waves className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                <span>FLOOD SITUATION & HISTORICAL EVIDENCE</span>
                <span className="rounded-full bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 text-[10px] font-black text-sky-400">
                  NATIONAL GRID
                </span>
              </CardTitle>
              <CardDescription className="text-xs">
                Active alerts, highest-risk river basins, rainfall telemetry, and georeferenced photo evidence
              </CardDescription>
            </div>
          </div>

          <Link to="/flood-history">
            <Button variant="outline-primary" size="sm" className="gap-1.5 rounded-xl font-bold text-xs">
              <span>Full Incident History & Gallery</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-6">
        {/* Top 3 Verified Photo Evidence Cards Preview */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5 text-primary" />
              <span>Verified Photographic Evidence (Recent Inundations)</span>
            </h4>
            <Link to="/flood-history" className="text-[11px] font-bold text-primary hover:underline flex items-center gap-0.5">
              View All 5 Photos <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => handleFlyToEvent(photo.latitude, photo.longitude, photo.title)}
                className="group relative overflow-hidden rounded-2xl border border-border/70 bg-black/40 shadow-sm transition-all duration-300 hover:border-primary/50 hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="relative h-36 w-full overflow-hidden">
                  <img
                    src={photo.photo_url}
                    alt={photo.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <SeverityBadge severity={photo.severity} size="sm" />
                    <span className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.2 text-[9px] font-black uppercase text-emerald-300 backdrop-blur-md">
                      {photo.verification_status}
                    </span>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[9px] text-white/90 font-mono">
                    <span>📍 {photo.district}, {photo.state}</span>
                    <span className="text-primary font-bold">{photo.event_year}</span>
                  </div>
                </div>

                <div className="p-3">
                  <h5 className="text-xs font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                    {photo.title}
                  </h5>
                  <p className="text-[10px] text-muted-foreground line-clamp-2 mt-1 leading-snug">
                    {photo.what_happened}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Split: Recent Major Floods + Risk Overview */}
        <div className="grid gap-4 lg:grid-cols-3 pt-2 border-t border-border/40">
          {/* Recent Major Flood Events */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              <span>Documented Major Flood Incidents</span>
            </h4>

            <div className="space-y-2.5">
              {recentEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="rakshak-gold-alert-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#85431E]/40 p-3.5 shadow-sm"
                >
                  <div className="relative z-10 space-y-1">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={ev.severity} size="sm" />
                      <span className="font-bold text-xs text-[#111111]">{ev.event_name}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#2E120D]">
                      <span className="flex items-center gap-1 font-bold">
                        <MapPin className="h-3 w-3 text-[#85431E]" />
                        {ev.district}, {ev.state}
                      </span>
                      {ev.rainfall_mm && (
                        <span className="font-mono text-[#14532D] font-bold">🌧️ {ev.rainfall_mm}mm</span>
                      )}
                      {ev.affected_population && (
                        <span className="font-mono text-[#7F1D1D] font-extrabold">
                          👥 {(ev.affected_population / 1000).toFixed(0)}k Affected
                        </span>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => handleFlyToEvent(ev.latitude, ev.longitude, ev.event_name)}
                    className="relative z-10 gap-1 rounded-xl text-xs font-bold shrink-0 self-end sm:self-center !bg-[#111111] !text-white hover:!bg-black !border-black/40 shadow-xs"
                  >
                    <Waves className="h-3 w-3 text-[#D39858]" />
                    <span>Archive Record</span>
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Highest-Risk States & Basin Summary */}
          <div className="space-y-3 rounded-2xl border border-[#85431E]/40 bg-[#E8C89A]/30 p-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-[#85431E]" />
              <span>Highest-Exposure River Basins</span>
            </h4>

            <div className="space-y-2 text-xs">
              {[
                { name: "Brahmaputra & Barak Basins", state: "Assam", risk: "Critical", status: "Active High Flood Season" },
                { name: "Kosi & Gangetic Riparian Reach", state: "Bihar", risk: "Critical", status: "Barrage Surcharge Threat" },
                { name: "Yamuna Upper & Delhi Plain", state: "Delhi NCR", risk: "High", status: "Monsoon Inundation Prone" },
                { name: "Mahanadi Deltaic Tributaries", state: "Odisha", risk: "High", status: "Hirakud Release Dependent" },
              ].map((basin, idx) => (
                <div key={idx} className="rakshak-gold-alert-card p-2.5 rounded-xl border border-[#85431E]/40 space-y-0.5 shadow-xs">
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-bold text-[#111111] text-[11px]">{basin.name}</span>
                    <span className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded ${
                      basin.risk === "Critical" ? "bg-[#7F1D1D] text-white border border-[#991B1B]" : "bg-[#9A3412] text-white border border-[#C2410C]"
                    }`}>
                      {basin.risk}
                    </span>
                  </div>
                  <p className="relative z-10 text-[10px] text-[#2E120D] font-semibold">{basin.state} • {basin.status}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

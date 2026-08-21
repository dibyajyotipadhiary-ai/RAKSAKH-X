import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  Waves,
  Search,
  RefreshCw,
  MapPin,
  Calendar,
  Image as ImageIcon,
  Shield,
  Layers,
  Compass,
  AlertCircle,
  FileText,
  Clock,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { HourglassLoader } from "@/components/ui/hourglass-loader";
import { AppleLiquidIncidentNav } from "@/components/navbar/AppleLiquidGlassNav";
import { FloodEventCard } from "@/features/flood-history/FloodEventCard";
import { FloodEvidenceGallery } from "@/features/flood-history/FloodEvidenceGallery";
import { FloodEventDetailModal } from "@/features/flood-history/FloodEventDetailModal";
import { FloodPhotoLightboxModal } from "@/features/flood-history/FloodPhotoLightboxModal";
import {
  floodHistoryService,
  type HistoricalFloodEvent,
  type FloodEvidencePhoto,
} from "@/services/floodHistoryService";
import { INDIAN_STATES } from "@/data/constants";
import { toast } from "@/stores/toastStore";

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

export default function FloodHistoryPage() {
  const navigate = useNavigate();

  // Data states
  const [events, setEvents] = React.useState<HistoricalFloodEvent[]>([]);
  const [photos, setPhotos] = React.useState<FloodEvidencePhoto[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = React.useState<boolean>(false);

  // Filter states
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [selectedState, setSelectedState] = React.useState<string>("ALL");
  const [selectedSeverity, setSelectedSeverity] = React.useState<string>("all");
  const [selectedFloodType, setSelectedFloodType] = React.useState<string>("all");
  const [activeTab, setActiveTab] = React.useState<"events" | "gallery">("events");

  // Modal states
  const [selectedEvent, setSelectedEvent] = React.useState<HistoricalFloodEvent | null>(null);
  const [selectedPhoto, setSelectedPhoto] = React.useState<FloodEvidencePhoto | null>(null);

  // Fetch data
  const fetchData = React.useCallback(async () => {
    try {
      const [eventsData, galleryData] = await Promise.all([
        floodHistoryService.getEvents({
          country: "India",
          state: selectedState !== "ALL" ? selectedState : undefined,
          severity: selectedSeverity !== "all" ? selectedSeverity : undefined,
          event_type: selectedFloodType !== "all" ? selectedFloodType : undefined,
          search: searchQuery.trim() || undefined,
        }),
        floodHistoryService.getPhotoGallery(),
      ]);

      setEvents(Array.isArray(eventsData) ? eventsData : []);
      setPhotos(Array.isArray(galleryData) ? galleryData : []);
    } catch (err) {
      console.error("Failed to load historical disaster records:", err);
      toast.error("Failed to load incident archive from server");
      setEvents([]);
      setPhotos([]);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedState, selectedSeverity, selectedFloodType, searchQuery]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchData();
  };

  const safeEvents = Array.isArray(events) ? events.filter(Boolean) : [];
  const safePhotos = Array.isArray(photos) ? photos.filter(Boolean) : [];

  const handleViewOnMap = (event: HistoricalFloodEvent) => {
    setSelectedEvent(event);
  };

  const handlePhotoViewOnMap = (lat: number, lng: number, name: string) => {
    toast.info(name, {
      description: `Geo-coordinates: ${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`,
    });
  };

  // Severity counts
  const criticalCount = safeEvents.filter((e) => (e?.severity || "").toLowerCase() === "critical").length;
  const highCount = safeEvents.filter((e) => (e?.severity || "").toLowerCase() === "high").length;

  return (
    <div className="rakshak-incident-archive-page relative overflow-hidden space-y-6 pb-12">
      {/* =========================================================================
          INCIDENT ARCHIVE: MOVING AMBIENT LIGHT BLOBS (#85431E, #D39858, #34150F)
         ========================================================================= */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
        {/* Blob 1: Honey Garlic #85431E */}
        <div className="archive-blob-1 absolute -top-24 left-[8%] h-[500px] w-[500px] rounded-full bg-[#85431E] opacity-20 blur-[130px]" />
        
        {/* Blob 2: Whiskey Sour #D39858 */}
        <div className="archive-blob-2 absolute top-[35%] right-[6%] h-[460px] w-[460px] rounded-full bg-[#D39858] opacity-15 blur-[140px]" />
        
        {/* Blob 3: Deep Bronze #34150F */}
        <div className="archive-blob-3 absolute -bottom-20 left-[30%] h-[560px] w-[560px] rounded-full bg-[#34150F] opacity-25 blur-[160px]" />
      </div>

      <div className="relative z-10 space-y-6">
        {/* 1. Main Apple Liquid Glass Navbar */}
        <AppleLiquidIncidentNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          eventsCount={events.length}
          photosCount={photos.length}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />

        {/* 2. Secondary Liquid Glass Search & Filter Control Bar */}
        <div className="rakshak-secondary-liquid-nav rounded-2xl p-3.5 sm:p-4 transition-all duration-300">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Events Input */}
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#D39858]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Disaster Events (name, state, cause...)"
                className="neomorph-inset h-9 w-full rounded-xl pl-9 pr-4 text-xs font-semibold text-[#F5E6D3] placeholder-[#A89280] outline-none transition-all duration-200 focus:border-[#D39858]/60 focus:ring-2 focus:ring-[#85431E]/40"
              />
            </div>

            {/* State & Disaster Type Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* State filter */}
              <div className="relative">
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="neomorph-inset h-9 rounded-xl px-3 pr-8 text-xs font-bold text-[#D39858] outline-none transition-all duration-200 hover:border-[#D39858]/40 focus:border-[#D39858]/60 focus:ring-2 focus:ring-[#85431E]/40 cursor-pointer appearance-none"
                >
                  <option value="ALL">All Indian States (National)</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s.code} value={s.name} className="bg-[#34150F] text-[#F5E6D3]">
                      {s.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#D39858]" />
              </div>

              {/* Disaster Type filter */}
              <div className="relative">
                <select
                  value={selectedFloodType}
                  onChange={(e) => setSelectedFloodType(e.target.value)}
                  className="neomorph-inset h-9 rounded-xl px-3 pr-8 text-xs font-bold text-[#D39858] outline-none transition-all duration-200 hover:border-[#D39858]/40 focus:border-[#D39858]/60 focus:ring-2 focus:ring-[#85431E]/40 cursor-pointer appearance-none"
                >
                  <option value="all">All Disaster Types</option>
                  <option value="river_flood" className="bg-[#34150F] text-[#F5E6D3]">Riverine Flood</option>
                  <option value="urban_flood" className="bg-[#34150F] text-[#F5E6D3]">Urban Inundation</option>
                  <option value="flash_flood" className="bg-[#34150F] text-[#F5E6D3]">Flash Flood</option>
                  <option value="dam_release" className="bg-[#34150F] text-[#F5E6D3]">Dam Release Surge</option>
                  <option value="coastal_flood" className="bg-[#34150F] text-[#F5E6D3]">Coastal / Tsunami / Storm Surge</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#D39858]" />
              </div>
            </div>
          </div>

          {/* Severity Filter Chips */}
          <div className="mt-3 pt-2.5 border-t border-[#D39858]/15 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSeverity("all")}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all duration-200 ${
                selectedSeverity === "all"
                  ? "bg-[#85431E] text-white shadow-md shadow-[#85431E]/40 border border-[#D39858]/50"
                  : "border border-[#D39858]/20 bg-[#34150F]/70 text-[#D9C4B2] hover:bg-[#85431E]/20 hover:text-white"
              }`}
            >
              All Severities
            </button>
            <button
              type="button"
              onClick={() => setSelectedSeverity("critical")}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all duration-200 flex items-center gap-1.5 ${
                selectedSeverity === "critical"
                  ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-900/40 border border-red-400/40"
                  : "border border-red-500/20 bg-red-950/30 text-red-400 hover:bg-red-950/50"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
              <span className="font-bold text-red-500">CRITICAL (<AnimatedNumber value={criticalCount} />)</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedSeverity("high")}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all duration-200 flex items-center gap-1.5 ${
                selectedSeverity === "high"
                  ? "bg-[#85431E] text-white shadow-md shadow-[#85431E]/40 border border-[#D39858]/50"
                  : "border border-[#D39858]/25 bg-[#34150F]/70 text-[#D39858] hover:bg-[#85431E]/20"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#D39858]" />
              High (<AnimatedNumber value={highCount} />)
            </button>
          </div>
        </div>

        {/* 3. Module Command Header Banner */}
        <div className="rakshak-gold-alert-card flex flex-col gap-4 rounded-3xl p-5 sm:p-6 shadow-xl border border-[#85431E]/40">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#2E120D] text-[#D39858] border border-[#85431E]/50 shadow-md archive-icon-animate">
                <Waves className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#111111]">
                    INCIDENT ARCHIVE
                  </h1>
                  <span className="rounded-full bg-[#14532D] border border-[#166534] px-2.5 py-0.5 text-[10px] font-black text-white shadow-xs">
                    INDIA ARCHIVES
                  </span>
                </div>
                <p className="text-xs text-[#2E120D] font-bold mt-0.5">
                  Comprehensive multi-decadal Indian disaster register • Geotagged photographic forensic evidence • CWC & NDMA Telemetry
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Main Content Areas (Disaster Events vs Photo Evidence Gallery) */}
        {activeTab === "events" ? (
          <div className="space-y-6">
            {/* Disaster Events Section Title */}
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base sm:text-lg font-black tracking-tight text-[#111111] flex items-center gap-2">
                <span className="font-black">DISASTER EVENTS</span>
                <span className="rounded-full bg-[#14532D] border border-[#166534] px-2.5 py-0.5 text-xs font-mono font-black text-white shadow-xs">
                  <AnimatedNumber value={safeEvents.length} /> VERIFIED RECORDS
                </span>
              </h2>
            </div>

            {/* Events Grid */}
            {loading ? (
              <div className="py-20 text-center">
                <HourglassLoader size="lg" message="Loading verified historical disaster registry..." />
              </div>
            ) : safeEvents.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground bg-card/40">
                <AlertCircle className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="font-bold text-foreground">No historical disaster events match your filter criteria.</p>
                <p className="text-xs text-muted-foreground mt-1">Try clearing filters or searching for another state/district.</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {safeEvents.map((event, idx) => (
                  <div
                    key={event.id}
                    className="archive-stagger-card"
                    style={{ animationDelay: `${idx * 45}ms` }}
                  >
                    <FloodEventCard
                      event={event}
                      onSelectEvent={(ev) => setSelectedEvent(ev)}
                      onViewOnMap={handleViewOnMap}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Photo Evidence Gallery Tab */
          <FloodEvidenceGallery
            photos={safePhotos}
            onOpenLightbox={(p) => setSelectedPhoto(p)}
            onViewOnMap={handlePhotoViewOnMap}
          />
        )}
      </div>

      {/* Modals */}
      <FloodEventDetailModal
        event={selectedEvent}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        onViewOnMap={handleViewOnMap}
      />

      <FloodPhotoLightboxModal
        photo={selectedPhoto}
        isOpen={Boolean(selectedPhoto)}
        onClose={() => setSelectedPhoto(null)}
        onViewOnMap={handlePhotoViewOnMap}
      />
    </div>
  );
}

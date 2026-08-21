import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  CloudRain,
  Waves,
  Activity,
  Flame,
  Wind,
  Compass,
  MapPin,
  ExternalLink,
  Clock,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Minus,
  Radio,
  RefreshCw,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguageStore } from "@/stores/languageStore";
import { weatherService } from "@/services/weatherService";
import { riverService } from "@/services/riverService";
import { seismicService } from "@/services/seismicService";
import { fireService } from "@/services/fireService";
import { socketService } from "@/services/socketService";
import type { WeatherStationData, RiverStationData, SeismicEventData, FireClusterData } from "@/data/hazardModuleData";

const STATE_APPROX_COORDS: Record<string, [number, number]> = {
  Delhi: [77.209, 28.6139],
  "West Bengal": [88.3639, 22.5726],
  Rajasthan: [71.3967, 25.7532],
  Assam: [91.7362, 26.1445],
  Maharashtra: [73.8567, 18.5204],
  Bihar: [85.1376, 25.5941],
  Odisha: [85.8245, 20.2961],
  Uttarakhand: [78.0322, 30.3165],
  Gujarat: [72.5714, 23.0225],
};

export function LiveMultiHazardCommandGrid() {
  const { t } = useLanguageStore();
  const navigate = useNavigate();

  const containerRef = React.useRef<HTMLDivElement>(null);
  const [weatherStations, setWeatherStations] = React.useState<WeatherStationData[]>([]);
  const [riverStations, setRiverStations] = React.useState<RiverStationData[]>([]);
  const [seismicEvents, setSeismicEvents] = React.useState<SeismicEventData[]>([]);
  const [fireClusters, setFireClusters] = React.useState<FireClusterData[]>([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [lastSyncTime, setLastSyncTime] = React.useState<string>("Live");

  const isMountedRef = React.useRef<boolean>(true);
  const inFlightRef = React.useRef<boolean>(false);

  const loadFeeds = React.useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    try {
      const [wData, rData, sData, fData] = await Promise.allSettled([
        weatherService.getWeatherStations(),
        riverService.getRiverStations(),
        seismicService.getSeismicEvents(0),
        fireService.getFireClusters(),
      ]);

      if (!isMountedRef.current) return;

      if (wData.status === "fulfilled" && Array.isArray(wData.value)) {
        setWeatherStations(wData.value.filter(Boolean).slice(0, 4));
      }
      if (rData.status === "fulfilled" && Array.isArray(rData.value)) {
        setRiverStations(rData.value.filter(Boolean).slice(0, 4));
      }
      if (sData.status === "fulfilled" && Array.isArray(sData.value)) {
        setSeismicEvents(sData.value.filter(Boolean).slice(0, 4));
      }
      if (fData.status === "fulfilled" && Array.isArray(fData.value)) {
        setFireClusters(fData.value.filter(Boolean).slice(0, 4));
      }

      setLastSyncTime(
        new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour12: false }) + " IST"
      );
    } catch (err) {
      console.warn("Non-fatal error in multi-hazard feeds:", err);
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
      inFlightRef.current = false;
    }
  }, []);

  React.useEffect(() => {
    isMountedRef.current = true;
    loadFeeds();

    // Subscribe to real-time Socket.IO broadcasts
    const unsubWeather = socketService.on("weather:update", () => {
      if (isMountedRef.current) loadFeeds();
    });
    const unsubRiver = socketService.on("river:update", () => {
      if (isMountedRef.current) loadFeeds();
    });
    const unsubSeismic = socketService.on("seismic:update", () => {
      if (isMountedRef.current) loadFeeds();
    });
    const unsubFire = socketService.on("fire:update", () => {
      if (isMountedRef.current) loadFeeds();
    });

    const interval = setInterval(() => {
      if (isMountedRef.current) {
        loadFeeds();
      }
    }, 45000); // 45s background polling fallback

    return () => {
      isMountedRef.current = false;
      unsubWeather();
      unsubRiver();
      unsubSeismic();
      unsubFire();
      clearInterval(interval);
    };
  }, [loadFeeds]);

  return (
    <div ref={containerRef} className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
            <Radio className="h-4.5 w-4.5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-foreground flex flex-wrap items-center gap-2">
              <span>{t.liveMultiHazardGrid || "LIVE NATIONAL MULTI-HAZARD TELEMETRY FEEDS"}</span>
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-black text-[#166534] border border-emerald-500/25">
                <span className="h-1.5 w-1.5 rounded-full bg-[#166534] animate-ping-slow" />
                {t.realTimeIngestion || "REAL-TIME FEEDS ACTIVE"}
              </span>
            </h3>
            <p className="text-xs text-muted-foreground font-medium">
              Synchronous telemetry stream from IMD, CWC, NCS & NASA FIRMS across Indian observation sectors
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-[10px] font-mono font-bold text-[#85431E]">
            Synced: {lastSyncTime}
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* 1. Live Weather Feed */}
        <Card className="liquid-glass rounded-3xl border border-border/80 shadow-lg overflow-hidden flex flex-col justify-between">
          <CardHeader className="border-b border-border/60 pb-3 bg-sky-500/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CloudRain className="h-4.5 w-4.5 text-sky-400" />
                <CardTitle className="text-sm font-black tracking-tight">
                  <span className="text-[#166534] font-black live-text">Live</span> Meteorological Grid
                </CardTitle>
              </div>
              <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-500/10 text-[#166534] border border-emerald-500/20">
                IMD • <span className="text-[#166534] font-black live-text">Live</span>
              </span>
            </div>
            <CardDescription className="text-[11px]">Surface temperature, precipitation & gusts</CardDescription>
          </CardHeader>
          <CardContent className="p-3.5 space-y-2.5 flex-1">
            {weatherStations.length === 0 ? (
              <div className="py-8 text-center space-y-1">
                <p className="text-xs text-muted-foreground font-semibold">
                  {isLoading ? "Synchronizing IMD stations…" : "NO VERIFIED LIVE DATA AVAILABLE"}
                </p>
              </div>
            ) : (
              weatherStations.map((st) => {
                const tempDisplay = typeof st.tempC === "number" ? Math.round(st.tempC) : (st.tempC ?? "--");
                const rainDisplay = typeof st.rainfall24hMm === "number" ? st.rainfall24hMm : 0;
                const windDisplay = typeof st.windKmph === "number" ? Math.round(st.windKmph) : 0;
                const windDir = st.windDirection || "N";
                const condition = st.condition || "Clear";
                const state = st.state || "India";

                return (
                  <div
                    key={st.id || Math.random().toString()}
                    onClick={() => navigate("/weather")}
                    className="rakshak-gold-alert-card p-2.5 rounded-2xl border border-[#85431E]/40 transition-all cursor-pointer space-y-1 group hover:scale-[1.01]"
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111111] line-clamp-1">
                        {st.stationName || "Observation Station"}
                      </span>
                      <span className="font-mono text-xs font-black text-[#14532D] bg-[#14532D]/15 px-1.5 py-0.2 rounded border border-[#166534]/30">
                        {tempDisplay}°C
                      </span>
                    </div>
                    <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#2E120D] font-bold">
                      <span>🌧️ {rainDisplay} mm</span>
                      <span>💨 {windDisplay} km/h ({windDir})</span>
                    </div>
                    <div className="relative z-10 flex items-center justify-between text-[9px] text-[#2E120D] font-semibold pt-0.5 border-t border-[#85431E]/20">
                      <span className="truncate max-w-[140px]">{condition}</span>
                      <span className="text-[#85431E] font-bold">📍 {state}</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
          <div className="p-3 border-t border-border/50 bg-muted/10 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
            <span>IMD Automated Stations</span>
            <Button variant="ghost" size="xs" onClick={() => navigate("/weather")} className="text-[10px] font-bold gap-1 text-sky-400">
              Weather Module <ArrowUpRight className="h-3 w-3" />
            </Button>
          </div>
        </Card>

        {/* 2. Live River Gauge Telemetry */}
        <Card className="liquid-glass rounded-3xl border border-border/80 shadow-lg overflow-hidden flex flex-col justify-between">
          <CardHeader className="border-b border-border/60 pb-3 bg-indigo-500/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Waves className="h-4.5 w-4.5 text-indigo-400" />
                <CardTitle className="text-sm font-black tracking-tight">
                  CWC River Gauges (<span className="text-[#166534] font-black live-text">Live</span>)
                </CardTitle>
              </div>
              <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-500/10 text-[#166534] border border-emerald-500/20">
                CWC • <span className="text-[#166534] font-black live-text">Live</span>
              </span>
            </div>
            <CardDescription className="text-[11px]">Hydrological discharge vs Warning Marks</CardDescription>
          </CardHeader>
          <CardContent className="p-3.5 space-y-2.5 flex-1">
            {riverStations.length === 0 ? (
              <div className="py-8 text-center space-y-1">
                <p className="text-xs text-muted-foreground font-semibold">
                  {isLoading ? "Synchronizing CWC gauges…" : "NO VERIFIED LIVE DATA AVAILABLE"}
                </p>
              </div>
            ) : (
              riverStations.map((r) => {
                const currentLevel = typeof r.currentLevelM === "number" ? r.currentLevelM : parseFloat(String(r.currentLevelM || 0)) || 0;
                const dangerLevel = typeof r.dangerLevelM === "number" ? r.dangerLevelM : parseFloat(String(r.dangerLevelM || 0)) || 0;
                const warningLevel = typeof r.warningLevelM === "number" ? r.warningLevelM : parseFloat(String(r.warningLevelM || 0)) || 0;
                const isDanger = dangerLevel > 0 && currentLevel >= dangerLevel;
                const isWarning = warningLevel > 0 && currentLevel >= warningLevel;
                const trendStr = (typeof r.trend === "string" ? r.trend : "steady").toUpperCase();
                const flowRate = typeof r.flowRateCusecs === "number" ? r.flowRateCusecs : parseFloat(String(r.flowRateCusecs || 0)) || 0;

                return (
                  <div
                    key={r.id || Math.random().toString()}
                    onClick={() => navigate("/rivers")}
                    className="rakshak-gold-alert-card p-2.5 rounded-2xl border border-[#85431E]/40 transition-all cursor-pointer space-y-1 group hover:scale-[1.01]"
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111111] line-clamp-1">
                        {r.riverName || "River"} ({r.stationName || "Station"})
                      </span>
                      <span
                        className={`font-mono text-xs font-black px-1.5 py-0.2 rounded ${
                          isDanger
                            ? "bg-[#7F1D1D] text-white border border-[#991B1B]"
                            : isWarning
                            ? "bg-[#9A3412] text-white border border-[#C2410C]"
                            : "bg-[#14532D] text-white border border-[#166534]"
                        }`}
                      >
                        {currentLevel.toFixed(2)}m
                      </span>
                    </div>
                    <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#2E120D] font-bold">
                      <span>DL: {dangerLevel.toFixed(2)}m | WL: {warningLevel.toFixed(2)}m</span>
                      <span className="flex items-center gap-0.5">
                        {trendStr === "RISING" ? (
                          <TrendingUp className="h-3 w-3 text-[#7F1D1D]" />
                        ) : trendStr === "FALLING" ? (
                          <TrendingDown className="h-3 w-3 text-[#14532D]" />
                        ) : (
                          <Minus className="h-3 w-3 text-[#2E120D]" />
                        )}
                        {trendStr}
                      </span>
                    </div>
                    <div className="relative z-10 flex items-center justify-between text-[9px] text-[#2E120D] font-semibold pt-0.5 border-t border-[#85431E]/20">
                      <span>Discharge: {Math.round(flowRate).toLocaleString()} cusecs</span>
                      <span className="text-[#85431E] font-bold">📍 {r.district || r.state || "India"}</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
          <div className="p-3 border-t border-border/50 bg-muted/10 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
            <span>Central Water Commission</span>
            <Button variant="ghost" size="xs" onClick={() => navigate("/rivers")} className="text-[10px] font-bold gap-1 text-indigo-400">
              River Radar <ArrowUpRight className="h-3 w-3" />
            </Button>
          </div>
        </Card>

        {/* 3. Live Seismic Detections */}
        <Card className="liquid-glass rounded-3xl border border-border/80 shadow-lg overflow-hidden flex flex-col justify-between">
          <CardHeader className="border-b border-border/60 pb-3 bg-amber-500/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-amber-400" />
                <CardTitle className="text-sm font-black tracking-tight">
                  Seismic Solutions (<span className="text-[#166534] font-black live-text">Live</span>)
                </CardTitle>
              </div>
              <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-500/10 text-[#166534] border border-emerald-500/20">
                NCS / USGS • <span className="text-[#166534] font-black live-text">Live</span>
              </span>
            </div>
            <CardDescription className="text-[11px]">Real-time regional earthquake solutions</CardDescription>
          </CardHeader>
          <CardContent className="p-3.5 space-y-2.5 flex-1">
            {seismicEvents.length === 0 ? (
              <div className="py-8 text-center space-y-1">
                <p className="text-xs text-muted-foreground font-semibold">
                  {isLoading ? "Synchronizing NCS array…" : "NO VERIFIED LIVE DATA AVAILABLE"}
                </p>
              </div>
            ) : (
              seismicEvents.map((eq) => {
                const mag = typeof eq.magnitude === "number" ? eq.magnitude : parseFloat(String(eq.magnitude || 0)) || 0;
                const depth = typeof eq.depthKm === "number" ? eq.depthKm : parseFloat(String(eq.depthKm || 10)) || 10;
                const lat = typeof eq.coordinates?.lat === "number" ? eq.coordinates.lat : (typeof (eq as any).latitude === "number" ? (eq as any).latitude : 20.59);
                const lng = typeof eq.coordinates?.lng === "number" ? eq.coordinates.lng : (typeof (eq as any).longitude === "number" ? (eq as any).longitude : 78.96);

                return (
                  <div
                    key={eq.id || Math.random().toString()}
                    onClick={() => navigate("/earthquakes")}
                    className="rakshak-gold-alert-card p-2.5 rounded-2xl border border-[#85431E]/40 transition-all cursor-pointer space-y-1 group hover:scale-[1.01]"
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111111] line-clamp-1">
                        {eq.epicenter || "Regional Epicenter"}
                      </span>
                      <span className="font-mono text-xs font-black text-white bg-[#9A3412] px-1.5 py-0.2 rounded border border-[#C2410C]">
                        M{mag.toFixed(1)}
                      </span>
                    </div>
                    <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#2E120D] font-bold">
                      <span>Depth: {depth} km</span>
                      <span className="truncate max-w-[120px]">{eq.timestamp || "Recently"}</span>
                    </div>
                    <div className="relative z-10 flex items-center justify-between text-[9px] text-[#2E120D] font-semibold pt-0.5 border-t border-[#85431E]/20">
                      <span>Source: NCS Broadband Grid</span>
                      <span className="text-[#85431E] font-bold">📍 {lat.toFixed(2)}°, {lng.toFixed(2)}°</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
          <div className="p-3 border-t border-border/50 bg-muted/10 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
            <span>Seismic Network</span>
            <Button variant="ghost" size="xs" onClick={() => navigate("/earthquakes")} className="text-[10px] font-bold gap-1 text-amber-400">
              Seismic Grid <ArrowUpRight className="h-3 w-3" />
            </Button>
          </div>
        </Card>

        {/* 4. Live Forest Fire & Thermal Anomalies */}
        <Card className="liquid-glass rounded-3xl border border-border/80 shadow-lg overflow-hidden flex flex-col justify-between">
          <CardHeader className="border-b border-border/60 pb-3 bg-red-500/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-4.5 w-4.5 text-red-400" />
                <CardTitle className="text-sm font-black tracking-tight">
                  Thermal Satellites (<span className="text-[#166534] font-black live-text">Live</span>)
                </CardTitle>
              </div>
              <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-500/10 text-[#166534] border border-emerald-500/20">
                NASA FIRMS • <span className="text-[#166534] font-black live-text">Live</span>
              </span>
            </div>
            <CardDescription className="text-[11px]">VIIRS & MODIS active thermal hotspots</CardDescription>
          </CardHeader>
          <CardContent className="p-3.5 space-y-2.5 flex-1">
            {fireClusters.length === 0 ? (
              <div className="py-8 text-center space-y-1">
                <p className="text-xs text-muted-foreground font-semibold">
                  {isLoading ? "Synchronizing NASA FIRMS…" : "NO VERIFIED LIVE DATA AVAILABLE"}
                </p>
              </div>
            ) : (
              fireClusters.map((f) => {
                const hotspots = typeof f.activeHotspots === "number" ? f.activeHotspots : parseInt(String(f.activeHotspots || 0), 10) || 0;
                const affectedArea = typeof f.affectedAreaHectares === "number" ? f.affectedAreaHectares : parseFloat(String(f.affectedAreaHectares || 0)) || 0;
                const windSpeed = typeof f.windSpeedKmph === "number" ? Math.round(f.windSpeedKmph) : 0;
                const windDir = f.windDirection || "N";
                const state = f.state || "India";

                return (
                  <div
                    key={f.id || Math.random().toString()}
                    onClick={() => navigate("/fires")}
                    className="rakshak-gold-alert-card p-2.5 rounded-2xl border border-[#85431E]/40 transition-all cursor-pointer space-y-1 group hover:scale-[1.01]"
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111111] line-clamp-1">
                        {f.location || "Active Fire Location"}
                      </span>
                      <span className="font-mono text-xs font-black text-white bg-[#7F1D1D] px-1.5 py-0.2 rounded border border-[#991B1B]">
                        {hotspots} Hotspots
                      </span>
                    </div>
                    <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-[#2E120D] font-bold">
                      <span>Area: {Math.round(affectedArea).toLocaleString()} Ha</span>
                      <span className="text-[#14532D] font-bold">{windSpeed} km/h {windDir}</span>
                    </div>
                    <div className="relative z-10 flex items-center justify-between text-[9px] text-[#2E120D] font-semibold pt-0.5 border-t border-[#85431E]/20">
                      <span>Sat: VIIRS / FSI</span>
                      <span className="text-[#85431E] font-bold">📍 {state}</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
          <div className="p-3 border-t border-border/50 bg-muted/10 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
            <span>NASA Satellite Sensors</span>
            <Button variant="ghost" size="xs" onClick={() => navigate("/fires")} className="text-[10px] font-bold gap-1 text-red-400">
              Fire Telemetry <ArrowUpRight className="h-3 w-3" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

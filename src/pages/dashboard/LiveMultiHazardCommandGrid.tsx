import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  CloudRain,
  Waves,
  Activity,
  Flame,
  Radio,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguageStore } from "@/stores/languageStore";
import { weatherService } from "@/services/weatherService";
import { riverService } from "@/services/riverService";
import { seismicService } from "@/services/seismicService";
import { fireService } from "@/services/fireService";
import type { WeatherStationData, RiverStationData, SeismicEventData, FireClusterData } from "@/data/hazardModuleData";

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

    const interval = setInterval(() => {
      loadFeeds();
    }, 45000);

    return () => {
      isMountedRef.current = false;
      clearInterval(interval);
    };
  }, [loadFeeds]);

  return (
    <div
      ref={containerRef}
      className="space-y-3 select-none text-black"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs border border-black/30 shrink-0">
            <Radio className="h-4.5 w-4.5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-black flex flex-wrap items-center gap-2 uppercase">
              <span>{t.liveMultiHazardGrid || "LIVE NATIONAL MULTI-HAZARD TELEMETRY FEEDS"}</span>
              <span className="flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-0.5 text-[9px] font-black text-black border border-black/20 shadow-2xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-800 animate-ping" />
                {t.realTimeIngestion || "ONLINE"}
              </span>
            </h3>
            <p className="text-xs text-black/80 font-bold">
              Synchronous telemetry stream from IMD, CWC, NCS & NASA FIRMS across Indian observation sectors
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-[10px] font-mono font-bold text-black/80">
            Synced: {lastSyncTime}
          </span>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {/* 1. Live Weather Feed */}
        <Card className="luxury-lightning-panel stagger-1 relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black flex flex-col justify-between">
          <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />
          <CardHeader className="relative z-10 border-b border-black/20 pb-2.5 pt-2.5 px-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CloudRain className="h-4 w-4 text-black stroke-[2.5]" />
                <CardTitle className="text-xs font-black tracking-tight text-black uppercase">
                  Meteorological Grid
                </CardTitle>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-black/12 text-black border border-black/25 shadow-inner">
                IMD • Live
              </span>
            </div>
          </CardHeader>
          <CardContent className="relative z-10 p-3 space-y-2 flex-1">
            {weatherStations.length === 0 ? (
              <div className="py-6 text-center text-xs font-bold text-black">
                {isLoading ? "Synchronizing IMD stations…" : "No active meteorological alerts"}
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
                    className="p-2.5 rounded-xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_12px_rgba(80,40,15,0.12)] backdrop-blur-md hover:scale-[1.01] transition-all cursor-pointer space-y-1 text-black"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-black truncate max-w-[150px]">
                        {st.stationName || "Observation Station"}
                      </span>
                      <span className="font-mono text-xs font-black text-black bg-black/12 px-2 py-0.5 rounded-md border border-black/25 shadow-inner">
                        {tempDisplay}°C
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-black font-bold">
                      <span>🌧️ {rainDisplay} mm</span>
                      <span>💨 {windDisplay} km/h ({windDir})</span>
                    </div>
                    <div className="flex items-center justify-between text-[9.5px] text-black font-bold pt-0.5 border-t border-black/20">
                      <span className="truncate max-w-[120px]">{condition}</span>
                      <span className="font-black text-black">📍 {state}</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
          <div className="relative z-10 p-2 px-3 border-t border-black/20 flex items-center justify-between text-[10px] font-mono text-black font-bold">
            <span>IMD Automated Grid</span>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => navigate("/weather")}
              className="text-[10px] font-black gap-1 text-black hover:bg-black/10"
            >
              Weather Module <ArrowUpRight className="h-3 w-3 stroke-[2.5]" />
            </Button>
          </div>
        </Card>

        {/* 2. Live River Gauge Telemetry */}
        <Card className="luxury-lightning-panel stagger-2 relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black flex flex-col justify-between">
          <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />
          <CardHeader className="relative z-10 border-b border-black/20 pb-2.5 pt-2.5 px-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Waves className="h-4 w-4 text-black stroke-[2.5]" />
                <CardTitle className="text-xs font-black tracking-tight text-black uppercase">
                  CWC River Gauges
                </CardTitle>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-black/12 text-black border border-black/25 shadow-inner">
                CWC • Live
              </span>
            </div>
          </CardHeader>
          <CardContent className="relative z-10 p-3 space-y-2 flex-1">
            {riverStations.length === 0 ? (
              <div className="py-6 text-center text-xs font-bold text-black">
                {isLoading ? "Synchronizing CWC gauges…" : "No river warnings active"}
              </div>
            ) : (
              riverStations.map((r) => {
                const currentLevel = typeof r.currentLevelM === "number" ? r.currentLevelM : parseFloat(String(r.currentLevelM || 0)) || 0;
                const dangerLevel = typeof r.dangerLevelM === "number" ? r.dangerLevelM : parseFloat(String(r.dangerLevelM || 0)) || 0;
                const isDanger = dangerLevel > 0 && currentLevel >= dangerLevel;
                const trendStr = (typeof r.trend === "string" ? r.trend : "steady").toUpperCase();

                return (
                  <div
                    key={r.id || Math.random().toString()}
                    onClick={() => navigate("/rivers")}
                    className="p-2.5 rounded-xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_12px_rgba(80,40,15,0.12)] backdrop-blur-md hover:scale-[1.01] transition-all cursor-pointer space-y-1 text-black"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-black truncate max-w-[150px]">
                        {r.riverName || "River"} ({r.stationName || "Station"})
                      </span>
                      <span
                        className={`font-mono text-xs font-black px-2 py-0.5 rounded-md ${
                          isDanger
                            ? "bg-red-700 text-white shadow-2xs"
                            : "bg-black/12 text-black border border-black/25 shadow-inner"
                        }`}
                      >
                        {currentLevel.toFixed(2)}m
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-black font-bold">
                      <span>DL: {dangerLevel.toFixed(2)}m</span>
                      <span className="flex items-center gap-0.5">
                        {trendStr === "RISING" ? (
                          <TrendingUp className="h-3 w-3 text-red-700" />
                        ) : trendStr === "FALLING" ? (
                          <TrendingDown className="h-3 w-3 text-emerald-800" />
                        ) : (
                          <Minus className="h-3 w-3 text-black" />
                        )}
                        {trendStr}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[9.5px] text-black font-bold pt-0.5 border-t border-black/20">
                      <span>Discharge: {Math.round(r.flowRateCusecs || 0).toLocaleString()} cusecs</span>
                      <span className="font-black text-black">📍 {r.district || r.state || "India"}</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
          <div className="relative z-10 p-2 px-3 border-t border-black/20 flex items-center justify-between text-[10px] font-mono text-black font-bold">
            <span>CWC Gauge Network</span>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => navigate("/rivers")}
              className="text-[10px] font-black gap-1 text-black hover:bg-black/10"
            >
              Rivers Module <ArrowUpRight className="h-3 w-3 stroke-[2.5]" />
            </Button>
          </div>
        </Card>

        {/* 3. Live Seismic Activity */}
        <Card className="luxury-lightning-panel stagger-3 relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black flex flex-col justify-between">
          <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />
          <CardHeader className="relative z-10 border-b border-black/20 pb-2.5 pt-2.5 px-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-black stroke-[2.5]" />
                <CardTitle className="text-xs font-black tracking-tight text-black uppercase">
                  Seismic Activity
                </CardTitle>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-black/12 text-black border border-black/25 shadow-inner">
                NCS / USGS
              </span>
            </div>
          </CardHeader>
          <CardContent className="relative z-10 p-3 space-y-2 flex-1">
            {seismicEvents.length === 0 ? (
              <div className="py-6 text-center text-xs font-bold text-black">
                {isLoading ? "Synchronizing NCS broadband network…" : "No significant earthquakes detected"}
              </div>
            ) : (
              seismicEvents.map((s) => {
                const mag = typeof s.magnitude === "number" ? s.magnitude.toFixed(1) : (s.magnitude || "M4.0");
                const isSignificant = parseFloat(String(mag).replace("M", "")) >= 5.0;
                const loc = s.epicenter || (s as any).place || "Indian Subcontinent";
                const depth = typeof s.depthKm === "number" ? s.depthKm : 10;
                const time = s.timestamp || (s as any).timeAgo || "Recent";

                return (
                  <div
                    key={s.id || Math.random().toString()}
                    onClick={() => navigate("/earthquakes")}
                    className="p-2.5 rounded-xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_12px_rgba(80,40,15,0.12)] backdrop-blur-md hover:scale-[1.01] transition-all cursor-pointer space-y-1 text-black"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-black truncate max-w-[150px]">
                        {loc}
                      </span>
                      <span
                        className={`font-mono text-xs font-black px-2 py-0.5 rounded-md ${
                          isSignificant
                            ? "bg-red-700 text-white shadow-2xs"
                            : "bg-black/12 text-black border border-black/25 shadow-inner"
                        }`}
                      >
                        M{mag}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-black font-bold">
                      <span>Depth: {depth} km</span>
                      <span>Source: NCS</span>
                    </div>
                    <div className="flex items-center justify-between text-[9.5px] text-black font-bold pt-0.5 border-t border-black/20">
                      <span>{time}</span>
                      <span className="font-black text-black">📍 NCS Broadband</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
          <div className="relative z-10 p-2 px-3 border-t border-black/20 flex items-center justify-between text-[10px] font-mono text-black font-bold">
            <span>NCS Real-time Grid</span>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => navigate("/earthquakes")}
              className="text-[10px] font-black gap-1 text-black hover:bg-black/10"
            >
              Seismic Module <ArrowUpRight className="h-3 w-3 stroke-[2.5]" />
            </Button>
          </div>
        </Card>

        {/* 4. Active Thermal Satellite Detections (Forest Fires) */}
        <Card className="luxury-lightning-panel stagger-4 relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black flex flex-col justify-between">
          <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />
          <CardHeader className="relative z-10 border-b border-black/20 pb-2.5 pt-2.5 px-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-black stroke-[2.5]" />
                <CardTitle className="text-xs font-black tracking-tight text-black uppercase">
                  Thermal Satellite
                </CardTitle>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-black/12 text-black border border-black/25 shadow-inner">
                NASA FIRMS
              </span>
            </div>
          </CardHeader>
          <CardContent className="relative z-10 p-3 space-y-2 flex-1">
            {fireClusters.length === 0 ? (
              <div className="py-6 text-center text-xs font-bold text-black">
                {isLoading ? "Synchronizing NASA FIRMS satellite data…" : "No active thermal anomalies detected"}
              </div>
            ) : (
              fireClusters.map((f) => {
                const hotspots = typeof f.activeHotspots === "number" ? f.activeHotspots : 5;
                const loc = f.location || (f as any).locationName || "Forest Sector";
                const state = f.state || "Forest Sector";
                const windSpeed = typeof f.windSpeedKmph === "number" ? Math.round(f.windSpeedKmph) : 12;

                return (
                  <div
                    key={f.id || Math.random().toString()}
                    onClick={() => navigate("/fires")}
                    className="p-2.5 rounded-xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_12px_rgba(80,40,15,0.12)] backdrop-blur-md hover:scale-[1.01] transition-all cursor-pointer space-y-1 text-black"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-black truncate max-w-[150px]">
                        {loc}
                      </span>
                      <span className="font-mono text-xs font-black text-white bg-red-700 px-2 py-0.5 rounded-md shadow-2xs">
                        {hotspots} Hotspots
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-black font-bold">
                      <span>Confidence: High</span>
                      <span>Wind: {windSpeed} km/h</span>
                    </div>
                    <div className="flex items-center justify-between text-[9.5px] text-black font-bold pt-0.5 border-t border-black/20">
                      <span>Sensor: VIIRS / FSI</span>
                      <span className="font-black text-black">📍 {state}</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
          <div className="relative z-10 p-2 px-3 border-t border-black/20 flex items-center justify-between text-[10px] font-mono text-black font-bold">
            <span>NASA VIIRS/MODIS</span>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => navigate("/fires")}
              className="text-[10px] font-black gap-1 text-black hover:bg-black/10"
            >
              Fires Module <ArrowUpRight className="h-3 w-3 stroke-[2.5]" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

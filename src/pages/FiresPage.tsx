import * as React from "react";
import { Flame, Wind, Users, Building2, MapPin, AlertTriangle, RefreshCw, AlertCircle } from "lucide-react";
import { fireService } from "@/services";
import type { FireClusterData } from "@/data/hazardModuleData";
import { toast } from "@/stores/toastStore";

export default function FiresPage() {
  const [clusters, setClusters] = React.useState<FireClusterData[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchFires = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fireService.getFireClusters();
      setClusters(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Failed to load satellite fire data:", err);
      setError("Unable to connect to NASA MODIS-FIRMS Satellite Grid. Please try again.");
      toast.error("Fire telemetry fetch failed.");
      setClusters([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchFires();
  }, [fetchFires]);

  const safeClusters = React.useMemo(
    () => (Array.isArray(clusters) ? clusters.filter(Boolean) : []),
    [clusters],
  );

  // Dynamic Metrics derived from real satellite clusters
  const totalHotspots = safeClusters.reduce((acc, c) => acc + (c?.activeHotspots || 0), 0);
  const totalScorchedHa = safeClusters.reduce((acc, c) => acc + (c?.affectedAreaHectares || 0), 0);

  return (
    <div className="forest-fires-section space-y-6 pb-12">
      {/* 1. Header Panel — Gold-Plated */}
      <div className="forest-fire-gold-panel flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl p-5 sm:p-6 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_16px_36px_rgba(133,67,30,0.35)] backdrop-blur-xl text-black">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#BA7B3C]/40 text-[#111111] border border-[#85431E]/60 shadow-inner">
            <Flame className="h-6 w-6 stroke-[2.5] text-[#85431E]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#111111] font-serif">
                FSI / MODIS-FIRMS Forest Fire Monitor
              </h1>
              <span className="rounded-full bg-[#166534]/20 px-3 py-0.5 text-[10px] font-black text-[#166534] border border-[#166534]/50 shadow-xs">
                ● LIVE SATELLITE API
              </span>
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-[#2E120D]/90 mt-0.5">
              Satellite Thermal Hotspot Detection & Forest Fire Spread Rate Analytics (NASA EONET / MODIS-FIRMS)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={fetchFires}
            className="flex items-center gap-2 rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-4 py-2 text-xs font-black text-black shadow-[inset_0_1px_2px_rgba(255,230,180,0.6),0_3px_8px_rgba(133,67,30,0.25)] hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
          >
            <RefreshCw className={`h-3.5 w-3.5 stroke-[2.5] ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {/* 2. Metrics Top Row — Gold-Plated Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Stat 1: Active Thermal Hotspots */}
        <div className="forest-fire-gold-card rounded-3xl p-5 border border-[#85431E]/60 flex flex-col justify-between cursor-pointer select-none">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#2E120D]">
              Active Thermal Hotspots
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#BA7B3C]/35 text-[#85431E] border border-[#85431E]/40 shadow-inner">
              <Flame className="h-5 w-5 stroke-[2.5] text-red-700 animate-pulse" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[#111111] my-1">
            {isLoading ? "…" : totalHotspots.toString()}
          </div>
          <p className="text-[11px] font-extrabold text-[#451A03]/80">
            Across {safeClusters.length} monitored forest sectors
          </p>
        </div>

        {/* Stat 2: Total Area Scorched */}
        <div className="forest-fire-gold-card rounded-3xl p-5 border border-[#85431E]/60 flex flex-col justify-between cursor-pointer select-none">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#2E120D]">
              Total Area Scorched
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#BA7B3C]/35 text-[#85431E] border border-[#85431E]/40 shadow-inner">
              <AlertTriangle className="h-5 w-5 stroke-[2.5] text-amber-800" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[#111111] my-1">
            {isLoading ? "…" : `${totalScorchedHa.toLocaleString()} Ha`}
          </div>
          <p className="text-[11px] font-extrabold text-[#451A03]/80">
            Impacted tree canopy & biosphere cover
          </p>
        </div>

        {/* Stat 3: Exposed Fringe Population */}
        <div className="forest-fire-gold-card rounded-3xl p-5 border border-[#85431E]/60 flex flex-col justify-between cursor-pointer select-none">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#2E120D]">
              Exposed Fringe Population
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#BA7B3C]/35 text-[#85431E] border border-[#85431E]/40 shadow-inner">
              <Users className="h-5 w-5 stroke-[2.5] text-[#85431E]" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono text-[#111111] my-1">
            {isLoading ? "…" : "162,000"}
          </div>
          <p className="text-[11px] font-extrabold text-[#451A03]/80">
            Fringe tribal hamlets & forest dwellers
          </p>
        </div>
      </div>

      {/* 3. Active Fire Clusters Grid — Gold-Plated Cards */}
      {isLoading ? (
        <div className="forest-fire-gold-panel flex h-64 flex-col items-center justify-center gap-3 rounded-3xl p-8 text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-[#85431E] stroke-[2.5]" />
          <p className="text-sm font-black text-[#111111]">Fetching Live Satellite Thermal Hotspots…</p>
          <p className="text-xs font-bold text-[#2E120D]/80">Connecting to NASA EONET & MODIS-FIRMS Satellite Grid</p>
        </div>
      ) : error ? (
        <div className="forest-fire-gold-panel flex h-64 flex-col items-center justify-center gap-3 rounded-3xl p-8 text-center border-red-800/60">
          <AlertCircle className="h-8 w-8 text-red-800 stroke-[2.5]" />
          <p className="text-sm font-black text-red-950">{error}</p>
          <button
            type="button"
            onClick={fetchFires}
            className="flex items-center gap-2 rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-4 py-2 text-xs font-black text-black shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
          >
            <RefreshCw className="h-4 w-4 stroke-[2.5]" />
            Retry Connection
          </button>
        </div>
      ) : safeClusters.length === 0 ? (
        <div className="forest-fire-gold-panel flex h-64 flex-col items-center justify-center gap-3 rounded-3xl p-8 text-center">
          <Flame className="h-8 w-8 text-[#85431E] stroke-[2.5]" />
          <p className="text-sm font-black text-[#111111]">No active forest fire thermal anomalies detected</p>
          <p className="text-xs font-bold text-[#2E120D]/80">Monitored forest reserves currently free of major active thermal hotspots</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {safeClusters.map((fire) => (
            <div
              key={fire.id}
              className="forest-fire-gold-card rounded-3xl p-5 border border-[#85431E]/60 flex flex-col justify-between cursor-pointer select-none"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2 border-b border-[#85431E]/30 pb-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#BA7B3C]/40 text-red-700 border border-[#85431E]/50 shrink-0">
                    <Flame className="h-4.5 w-4.5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[#111111] leading-snug">
                      {fire.location}
                    </h3>
                    <p className="text-[11px] font-extrabold text-[#2E120D] flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3 stroke-[2.5]" />
                      {fire.state} ({fire.district})
                    </p>
                  </div>
                </div>

                <span className="shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-800/15 text-red-950 border border-red-800/40 shadow-xs">
                  {fire.severity || "HIGH"}
                </span>
              </div>

              {/* Data Inset Grid */}
              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <div className="forest-fire-inner-box rounded-2xl p-3 text-center">
                  <p className="text-[10px] font-black uppercase text-[#2E120D]">Active Hotspots</p>
                  <p className="font-mono font-black text-red-900 text-lg mt-0.5">{fire.activeHotspots}</p>
                </div>
                <div className="forest-fire-inner-box rounded-2xl p-3 text-center">
                  <p className="text-[10px] font-black uppercase text-[#2E120D]">Affected Area</p>
                  <p className="font-mono font-black text-[#111111] text-lg mt-0.5">{fire.affectedAreaHectares} Ha</p>
                </div>
              </div>

              {/* Parameters List */}
              <div className="space-y-2 text-xs border-t border-[#85431E]/25 pt-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold text-[#2E120D]">
                    <Wind className="h-3.5 w-3.5 stroke-[2.5] text-[#85431E]" /> Wind:
                  </span>
                  <span className="font-mono font-black text-[#111111]">
                    {fire.windSpeedKmph} km/h {fire.windDirection}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold text-[#2E120D]">
                    <Users className="h-3.5 w-3.5 stroke-[2.5] text-[#85431E]" /> Nearby Pop:
                  </span>
                  <span className="font-mono font-black text-[#111111] truncate max-w-[160px]">
                    {fire.nearbyPopulation}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold text-[#2E120D]">
                    <Building2 className="h-3.5 w-3.5 stroke-[2.5] text-[#85431E]" /> Nearby Asset:
                  </span>
                  <span className="font-bold text-[#111111] truncate max-w-[160px]">
                    {fire.nearbyInfra}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

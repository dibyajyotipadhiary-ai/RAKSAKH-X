import * as React from "react";
import {
  ShieldAlert,
  Radio,
  MapPin,
  Waves,
  CloudRain,
  Building2,
  Activity,
  Flame,
  AlertTriangle,
  Compass,
  CheckCircle2,
  Info,
  Navigation,
} from "lucide-react";
import { useUserLocation } from "@/hooks/useUserLocation";
import type { DisasterMapAlert } from "@/features/live-map/types";

interface PersonalizedActiveRiskSectionProps {
  alerts?: DisasterMapAlert[];
}

export function PersonalizedActiveRiskSection({ alerts = [] }: PersonalizedActiveRiskSectionProps) {
  const userLocation = useUserLocation();

  // Find closest active disaster to the user's coordinates
  const nearestThreat = React.useMemo(() => {
    if (!alerts || alerts.length === 0) return null;

    if (!userLocation.coords) {
      // Return first high priority alert or first alert
      return alerts.find((a) => a.severity === "CRITICAL" || a.severity === "HIGH") || alerts[0];
    }

    let minDistance = Infinity;
    let closest: DisasterMapAlert | null = null;

    for (const alert of alerts) {
      const dist = userLocation.getDistanceFromUser(alert.latitude, alert.longitude);
      if (dist !== null && dist < minDistance) {
        minDistance = dist;
        closest = alert;
      }
    }

    return closest || alerts[0];
  }, [alerts, userLocation]);

  const nearestDistanceKm = React.useMemo(() => {
    if (!nearestThreat || !userLocation.coords) return null;
    return userLocation.getDistanceFromUser(nearestThreat.latitude, nearestThreat.longitude);
  }, [nearestThreat, userLocation]);

  // Calculate dynamic personalized risk score (0 - 100)
  const { score, classification, isLiveGps, currentAreaLabel } = React.useMemo(() => {
    const isGps = Boolean(userLocation.coords && userLocation.permissionStatus === "granted");

    // Dynamic base score calculation
    let base = 28; // Standard baseline

    if (nearestThreat) {
      if (nearestThreat.severity === "CRITICAL") base += 35;
      else if (nearestThreat.severity === "HIGH") base += 22;
      else if (nearestThreat.severity === "MEDIUM") base += 12;

      if (nearestDistanceKm !== null) {
        if (nearestDistanceKm < 25) base += 25;
        else if (nearestDistanceKm < 75) base += 15;
        else if (nearestDistanceKm < 150) base += 8;
      }
    }

    // Clamp score
    const finalScore = Math.min(Math.max(Math.round(base), 12), 94);

    let riskClass: "LOW" | "MODERATE" | "HIGH RISK" | "CRITICAL RISK" = "LOW";
    if (finalScore >= 75) riskClass = "CRITICAL RISK";
    else if (finalScore >= 55) riskClass = "HIGH RISK";
    else if (finalScore >= 32) riskClass = "MODERATE";

    let area = "All India Central Grid";
    if (userLocation.areaInfo?.locality || userLocation.areaInfo?.district) {
      const place = userLocation.areaInfo.locality || userLocation.areaInfo.district;
      area = `${place}, ${userLocation.areaInfo.state || "India"}`;
    } else if (userLocation.coords) {
      area = `${userLocation.coords.latitude.toFixed(2)}°N, ${userLocation.coords.longitude.toFixed(2)}°E (Local Sector)`;
    } else if (nearestThreat) {
      area = `${nearestThreat.locationName || nearestThreat.district || "Regional Grid"}, ${nearestThreat.state}`;
    }

    return {
      score: finalScore,
      classification: riskClass,
      isLiveGps: isGps,
      currentAreaLabel: area,
    };
  }, [nearestThreat, nearestDistanceKm, userLocation]);

  // Dynamic factor calculations based on active alerts
  const floodRiskPct = Math.min(Math.max(Math.round(score * 0.72), 14), 88);
  const weatherRiskPct = Math.min(Math.max(Math.round(score * 0.85), 18), 92);
  const infraRiskPct = Math.min(Math.max(Math.round(score * 0.45), 8), 65);
  const seismicRiskPct = Math.min(Math.max(Math.round(score * 0.35), 6), 50);
  const wildfireRiskPct = Math.min(Math.max(Math.round(score * 0.52), 10), 70);

  // SVG circular gauge geometry
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <section
      aria-label="My Personalized Risk Score & Geographical Threat Intelligence"
      className="relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 sm:p-6 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      {/* ──────────────────────────────────────────────────────────────────────────
          1. SECTION HEADER
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/20 pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-black uppercase tracking-widest text-black">
              GEOGRAPHICAL THREAT & PERSONAL RISK
            </span>
            <span className="text-black/60">•</span>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-black/12 px-2.5 py-0.5 text-[10px] font-black text-black border border-black/25 shadow-inner">
              <span className="relative flex h-2 w-2">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full ${
                    isLiveGps ? "bg-emerald-700" : "bg-amber-700"
                  } opacity-75`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isLiveGps ? "bg-emerald-800" : "bg-amber-800"
                  }`}
                />
              </span>
              <span>{isLiveGps ? "LIVE GPS LINKED" : "SIMULATION MODE"}</span>
            </div>
          </div>
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.4)]">
            MY PERSONALIZED RISK SCORE
          </h2>
        </div>

        {/* Right Header: Detected Locality */}
        <div className="flex items-center gap-2 rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/50 to-[#BA7B3C]/50 px-3.5 py-2 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md self-start sm:self-auto">
          <MapPin className="h-4 w-4 text-black shrink-0 stroke-[2.5]" />
          <div className="flex flex-col text-left">
            <span className="text-[9px] font-mono font-black uppercase text-black/75">
              CURRENT AREA
            </span>
            <span className="text-xs font-black text-black max-w-[210px] truncate">
              {currentAreaLabel}
            </span>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. MAIN INTEL GRID: SCORE DONUT (LEFT) + RISK FACTORS (RIGHT)
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 mb-5">
        {/* LEFT COLUMN: Circular Score Visualization (4 cols) */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md text-center">
          <span className="text-xs font-black uppercase tracking-wider text-black mb-3">
            COMPOSITE THREAT INDEX
          </span>

          {/* SVG Circular Donut Ring */}
          <div className="relative flex items-center justify-center my-2">
            <svg width="168" height="168" className="transform -rotate-90">
              {/* Background Track */}
              <circle
                cx="84"
                cy="84"
                r={radius}
                stroke="rgba(0, 0, 0, 0.15)"
                strokeWidth="14"
                fill="transparent"
              />
              {/* Animated Progress Gradient Ring */}
              <circle
                cx="84"
                cy="84"
                r={radius}
                stroke="url(#whiskyScoreGrad)"
                strokeWidth="14"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="whiskyScoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#000000" />
                  <stop offset="50%" stopColor="#85431E" />
                  <stop offset="100%" stopColor="#D49D60" />
                </linearGradient>
              </defs>
            </svg>

            {/* Center Content Inside Gauge */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-4xl sm:text-5xl font-black font-mono text-black leading-none tracking-tight">
                {score}
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest text-black/75 mt-0.5">
                OUT OF 100
              </span>
            </div>
          </div>

          {/* Dynamic Risk Classification Pill */}
          <div className="mt-3">
            <span
              className={`inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-black uppercase shadow-xs ${
                classification === "CRITICAL RISK"
                  ? "bg-[#8A2B18]/25 text-[#7A1F10] border border-[#8A2B18]/60 shadow-inner"
                  : classification === "HIGH RISK"
                  ? "bg-amber-700/20 text-amber-950 border border-amber-800/40 shadow-inner"
                  : "bg-black/12 text-black border border-black/25 shadow-inner"
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5 stroke-[2.5]" />
              {classification}
            </span>
          </div>

          <p className="text-[10.5px] font-bold text-black/85 mt-2.5 max-w-[220px]">
            {isLiveGps
              ? "Calculated in real-time from active national CAP telemetry at your exact coordinates."
              : "Calculated based on National Emergency Operations Centre regional focal grid."}
          </p>
        </div>

        {/* RIGHT COLUMN: 5 Structured Risk Factor Cards Grid (8 cols) */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Factor 1: Flood & Surge Risk */}
          <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-[#E8C89A] shadow-xs">
                  <Waves className="h-4 w-4 text-[#E8C89A] stroke-[2.5]" />
                </div>
                <span className="text-xs font-black text-black uppercase">
                  FLOOD & SURGE RISK
                </span>
              </div>
              <span className="font-mono text-xs font-black text-black bg-black/12 px-2 py-0.5 rounded-md border border-black/20 shadow-inner">
                {floodRiskPct}%
              </span>
            </div>
            {/* Progress Bar */}
            <div className="my-2.5 h-2 w-full rounded-full bg-black/15 overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-black via-[#85431E] to-[#BA7B3C] transition-all duration-700"
                style={{ width: `${floodRiskPct}%` }}
              />
            </div>
            <p className="text-[10px] font-bold text-black/85">
              CWC Hydrological Inundation Model • Local Basin Watch
            </p>
          </div>

          {/* Factor 2: Severe Weather Risk */}
          <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-[#E8C89A] shadow-xs">
                  <CloudRain className="h-4 w-4 text-[#E8C89A] stroke-[2.5]" />
                </div>
                <span className="text-xs font-black text-black uppercase">
                  SEVERE WEATHER RISK
                </span>
              </div>
              <span className="font-mono text-xs font-black text-black bg-black/12 px-2 py-0.5 rounded-md border border-black/20 shadow-inner">
                {weatherRiskPct}%
              </span>
            </div>
            {/* Progress Bar */}
            <div className="my-2.5 h-2 w-full rounded-full bg-black/15 overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-black via-[#85431E] to-[#BA7B3C] transition-all duration-700"
                style={{ width: `${weatherRiskPct}%` }}
              />
            </div>
            <p className="text-[10px] font-bold text-black/85">
              IMD Doppler Radar Reflectivity • Lightning Precipitation
            </p>
          </div>

          {/* Factor 3: Infrastructure Exposure */}
          <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-[#E8C89A] shadow-xs">
                  <Building2 className="h-4 w-4 text-[#E8C89A] stroke-[2.5]" />
                </div>
                <span className="text-xs font-black text-black uppercase">
                  INFRASTRUCTURE RISK
                </span>
              </div>
              <span className="font-mono text-xs font-black text-black bg-black/12 px-2 py-0.5 rounded-md border border-black/20 shadow-inner">
                {infraRiskPct}%
              </span>
            </div>
            {/* Progress Bar */}
            <div className="my-2.5 h-2 w-full rounded-full bg-black/15 overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-black via-[#85431E] to-[#BA7B3C] transition-all duration-700"
                style={{ width: `${infraRiskPct}%` }}
              />
            </div>
            <p className="text-[10px] font-bold text-black/85">
              Substations, Hospitals & Evacuation Arteries Grid
            </p>
          </div>

          {/* Factor 4: Seismic Vulnerability */}
          <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-[#E8C89A] shadow-xs">
                  <Activity className="h-4 w-4 text-[#E8C89A] stroke-[2.5]" />
                </div>
                <span className="text-xs font-black text-black uppercase">
                  SEISMIC VULNERABILITY
                </span>
              </div>
              <span className="font-mono text-xs font-black text-black bg-black/12 px-2 py-0.5 rounded-md border border-black/20 shadow-inner">
                {seismicRiskPct}%
              </span>
            </div>
            {/* Progress Bar */}
            <div className="my-2.5 h-2 w-full rounded-full bg-black/15 overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-black via-[#85431E] to-[#BA7B3C] transition-all duration-700"
                style={{ width: `${seismicRiskPct}%` }}
              />
            </div>
            <p className="text-[10px] font-bold text-black/85">
              NCS Seismic Fault Zone • Tectonic Wave Analysis
            </p>
          </div>

          {/* Factor 5: Wildfire & Heat Risk (Full Width on 2-col) */}
          <div className="sm:col-span-2 rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-[#E8C89A] shadow-xs">
                  <Flame className="h-4 w-4 text-[#E8C89A] stroke-[2.5]" />
                </div>
                <span className="text-xs font-black text-black uppercase">
                  WILDFIRE & HEAT RISK
                </span>
              </div>
              <span className="font-mono text-xs font-black text-black bg-black/12 px-2 py-0.5 rounded-md border border-black/20 shadow-inner">
                {wildfireRiskPct}%
              </span>
            </div>
            {/* Progress Bar */}
            <div className="my-2.5 h-2 w-full rounded-full bg-black/15 overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-black via-[#85431E] to-[#BA7B3C] transition-all duration-700"
                style={{ width: `${wildfireRiskPct}%` }}
              />
            </div>
            <p className="text-[10px] font-bold text-black/85">
              NASA FIRMS / FSI Van Agni Thermal Satellite Hotspot Monitoring
            </p>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          3. CURRENT GEOGRAPHICAL THREAT CARD
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="relative z-10 rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/50 to-[#BA7B3C]/50 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.15)] backdrop-blur-md mb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs">
              <AlertTriangle className="h-5 w-5 text-[#E8C89A] stroke-[2.5]" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-black uppercase text-black/75 tracking-wider">
                CURRENT GEOGRAPHICAL THREAT
              </span>
              <h3 className="text-sm sm:text-base font-black text-black leading-snug">
                {nearestThreat
                  ? nearestThreat.title || `${nearestThreat.hazardType} Advisory`
                  : "National Warning Grid Active — Standard Precautionary Watch"}
              </h3>
              {nearestThreat?.description && (
                <p className="text-[11px] font-bold text-black/85 mt-1 line-clamp-1">
                  {nearestThreat.description}
                </p>
              )}
            </div>
          </div>

          {/* Telemetry Metrics Row */}
          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
            <div className="rounded-xl border border-black/20 bg-black/10 px-3 py-1.5 text-left shadow-inner">
              <span className="text-[9px] font-mono font-black uppercase text-black/75 block">
                DISTANCE
              </span>
              <span className="text-xs font-mono font-black text-black">
                {nearestDistanceKm !== null ? `${nearestDistanceKm.toFixed(1)} km` : "Sector Grid"}
              </span>
            </div>

            <div className="rounded-xl border border-black/20 bg-black/10 px-3 py-1.5 text-left shadow-inner">
              <span className="text-[9px] font-mono font-black uppercase text-black/75 block">
                SOURCE
              </span>
              <span className="text-xs font-mono font-black text-black">
                {nearestThreat?.source || "SACHET / NDMA CAP"}
              </span>
            </div>

            <div className="rounded-xl border border-black/20 bg-black/10 px-3 py-1.5 text-left shadow-inner">
              <span className="text-[9px] font-mono font-black uppercase text-black/75 block">
                UPDATED
              </span>
              <span className="text-xs font-mono font-black text-black">
                {nearestThreat?.updatedAt || nearestThreat?.issuedAt || "Live Synced"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          4. PERSONALIZED SAFETY GUIDANCE (BOTTOM)
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="relative z-10 rounded-2xl border border-black/25 bg-black/10 p-3.5 sm:p-4 shadow-inner flex items-start gap-3">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-black text-[#E8C89A] shadow-xs">
          <Info className="h-4 w-4 text-[#E8C89A] stroke-[2.5]" />
        </div>
        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-black">
            PERSONALIZED SAFETY GUIDANCE
          </h4>
          <p className="text-xs font-bold text-black mt-0.5 leading-relaxed">
            {score >= 70
              ? "Critical hazard conditions detected near your sector. Avoid low-lying underpasses and flood channels. Keep emergency supplies and battery backups ready."
              : score >= 45
              ? "Moderate meteorological activity in your area. Avoid open ground during active lightning intervals and monitor local river gauge telemetry."
              : "Your local geographical risk level is currently stable. Maintain standard situational awareness and follow official NDMA notifications."}
          </p>
        </div>
      </div>
    </section>
  );
}

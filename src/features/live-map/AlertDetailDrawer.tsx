import * as React from "react";
import {
  X,
  ExternalLink,
  MapPin,
  Clock,
  ShieldAlert,
  AlertTriangle,
  Building2,
  Navigation,
  Radio,
  Sun,
  Wind,
  Droplet,
  CloudRain,
} from "lucide-react";
import type { DisasterMapAlert } from "./types";

interface AlertDetailDrawerProps {
  alert: DisasterMapAlert | null;
  onClose: () => void;
  onFocusOnMap?: (alert: DisasterMapAlert) => void;
}

export function AlertDetailDrawer({ alert, onClose, onFocusOnMap }: AlertDetailDrawerProps) {
  if (!alert) return null;

  const severityBadgeClass =
    alert.severity === "CRITICAL"
      ? "bg-black text-[#E8C89A] border-black"
      : alert.severity === "HIGH"
      ? "bg-black text-[#E8C89A] border-black"
      : alert.severity === "MEDIUM"
      ? "bg-black text-[#E8C89A] border-black"
      : "bg-black text-[#E8C89A] border-black";

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs transition-opacity duration-300 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Backdrop click to close */}
      <div className="flex-1" onClick={onClose} />

      {/* Gold-Plated Drawer Container */}
      <div className="relative w-full max-w-md h-full overflow-y-auto border-l border-black/35 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-6 shadow-2xl transition-transform duration-300 text-black">
        {/* Header with Close */}
        <div className="flex items-center justify-between border-b border-black/25 pb-3.5 mb-4">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-black animate-pulse stroke-[2.5]" />
            <span className="text-[11px] font-black uppercase tracking-widest text-black">
              SACHET • EMERGENCY ALERT INTEL
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-black/30 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] p-1.5 text-black hover:border-black/50 transition-all cursor-pointer shadow-xs active:scale-95"
            title="Close Drawer"
          >
            <X className="h-5 w-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Alert Type & Severity */}
        <div className="mb-4 space-y-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black rounded-full border shadow-2xs ${severityBadgeClass}`}
            >
              <AlertTriangle className="h-3.5 w-3.5 stroke-[2.5]" />
              {alert.severity} SEVERITY
            </span>
            <span className="text-xs font-black text-black uppercase bg-black/12 px-2.5 py-0.5 rounded-full border border-black/25 shadow-inner">
              {alert.category}
            </span>
          </div>
          <h2 className="text-lg font-black text-black leading-tight">
            {alert.title}
          </h2>
        </div>

        {/* Location & Coordinates */}
        <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3.5 mb-3.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md">
          <div className="flex items-start gap-2.5">
            <MapPin className="h-4 w-4 text-black shrink-0 mt-0.5 stroke-[2.5]" />
            <div>
              <div className="text-xs font-black text-black">
                {alert.locationName}
              </div>
              <div className="text-[11px] font-bold text-black/85 mt-0.5">
                {alert.state} {alert.district ? `• District: ${alert.district}` : ""}
              </div>
              <div className="flex items-center gap-3 mt-2 text-[10px] font-mono font-black text-black/80">
                <span>LAT: {alert.latitude.toFixed(4)}° N</span>
                <span>LNG: {alert.longitude.toFixed(4)}° E</span>
                {alert.affectedRadiusKm && <span>RADIUS: ~{alert.affectedRadiusKm} km</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Live Weather & Meteorological Context */}
        {alert.weatherContext && (
          <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3.5 mb-3.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md space-y-2">
            <div className="flex items-center justify-between border-b border-black/20 pb-1.5">
              <span className="text-[10px] font-mono font-black uppercase text-black flex items-center gap-1">
                <Sun className="h-3.5 w-3.5 text-black" />
                METEOROLOGICAL TELEMETRY
              </span>
              {alert.weatherContext.temperature !== undefined && (
                <span className="font-mono text-xs font-black text-black">
                  {alert.weatherContext.temperature}°C
                </span>
              )}
            </div>
            <div className="text-xs font-black text-black">
              Condition: {alert.weatherContext.condition || "Severe Weather Alert"}
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-black text-black">
              {alert.weatherContext.rainProbability !== undefined && (
                <div className="flex items-center gap-1 bg-black/10 p-1.5 rounded-lg border border-black/20 shadow-inner">
                  <CloudRain className="h-3 w-3 text-black" />
                  <span>Rain: {alert.weatherContext.rainProbability}%</span>
                </div>
              )}
              {alert.weatherContext.windSpeedKmph !== undefined && (
                <div className="flex items-center gap-1 bg-black/10 p-1.5 rounded-lg border border-black/20 shadow-inner">
                  <Wind className="h-3 w-3 text-black" />
                  <span>Wind: {alert.weatherContext.windSpeedKmph} km/h</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Timeline Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-3.5">
          <div className="rounded-xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-black/80">
              <Clock className="h-3 w-3 stroke-[2.5]" /> Issued Time
            </div>
            <div className="text-xs font-mono font-black text-black mt-1">
              {formatDate(alert.issuedAt)}
            </div>
          </div>

          <div className="rounded-xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-black/80">
              <Clock className="h-3 w-3 stroke-[2.5]" /> Valid Until
            </div>
            <div className="text-xs font-mono font-black text-black mt-1">
              {formatDate(alert.expiresAt)}
            </div>
          </div>
        </div>

        {/* Issuing Authority */}
        <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3.5 mb-3.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md">
          <div className="flex items-center gap-2 mb-1 text-[10px] font-black uppercase text-black">
            <Building2 className="h-3.5 w-3.5 stroke-[2.5]" /> Official Issuing Authority
          </div>
          <div className="text-xs font-black text-black">
            {alert.issuingAuthority}
          </div>
          <div className="text-[11px] font-bold text-black/85 mt-0.5">
            Source: {alert.source}
          </div>
        </div>

        {/* Detailed Description */}
        <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-3.5 mb-3.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md">
          <div className="text-[10px] font-mono font-black uppercase text-black/75 mb-1.5">
            Official Hazard Synopsis
          </div>
          <p className="text-xs font-bold text-black leading-relaxed">
            {alert.description}
          </p>
        </div>

        {/* Recommended Actions */}
        {alert.recommendedAction && (
          <div className="rounded-2xl border border-black/25 bg-black/10 p-3.5 mb-5 shadow-inner">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-black mb-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-black stroke-[2.5]" /> Recommended Safety Action
            </div>
            <p className="text-xs font-bold text-black leading-relaxed">
              {alert.recommendedAction}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 pt-2 border-t border-black/25">
          {onFocusOnMap && (
            <button
              type="button"
              onClick={() => {
                onFocusOnMap(alert);
                onClose();
              }}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-black/30 bg-black text-[#E8C89A] px-4 py-2.5 text-xs font-black shadow-xs hover:bg-black/90 active:scale-95 transition-all cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5 stroke-[2.5]" />
              OPEN ON LIVE MAP
            </button>
          )}

          {alert.sourceUrl && (
            <a
              href={alert.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-4 py-2.5 text-xs font-black text-black hover:brightness-105 transition-all shadow-xs"
            >
              <ExternalLink className="h-3.5 w-3.5 stroke-[2.5]" />
              VIEW OFFICIAL ALERT
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

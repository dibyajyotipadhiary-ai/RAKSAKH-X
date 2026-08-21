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
} from "lucide-react";
import type { DisasterMapAlert } from "./types";

interface AlertDetailDrawerProps {
  alert: DisasterMapAlert | null;
  onClose: () => void;
  onFocusOnMap?: (alert: DisasterMapAlert) => void;
}

export function AlertDetailDrawer({ alert, onClose, onFocusOnMap }: AlertDetailDrawerProps) {
  if (!alert) return null;

  const severityColors = {
    CRITICAL: "bg-red-600/20 text-red-950 border-red-700/60 font-black",
    HIGH: "bg-amber-600/20 text-amber-950 border-amber-700/60 font-black",
    MEDIUM: "bg-yellow-600/20 text-yellow-950 border-yellow-700/60 font-black",
    LOW: "bg-emerald-600/20 text-emerald-950 border-emerald-700/60 font-black",
  };

  const severityBadgeClass = severityColors[alert.severity] || severityColors.LOW;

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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs transition-opacity duration-300">
      {/* Backdrop click to close */}
      <div className="flex-1" onClick={onClose} />

      {/* Gold-Plated Drawer Container */}
      <div className="relative w-full max-w-md h-full overflow-y-auto border-l border-[#85431E]/70 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-6 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_16px_36px_rgba(133,67,30,0.4)] transition-transform duration-300">
        {/* Header with Close */}
        <div className="flex items-center justify-between border-b border-[#85431E]/30 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-black animate-pulse stroke-[2.5]" />
            <span className="text-[11px] font-black uppercase tracking-widest text-black">
              DISASTER ALERT INTEL
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-black hover:bg-black/10 transition-colors cursor-pointer"
            title="Close Drawer"
          >
            <X className="h-5 w-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Alert Type & Severity */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black rounded-full border shadow-xs ${severityBadgeClass}`}
            >
              <AlertTriangle className="h-3.5 w-3.5 stroke-[2.5]" />
              {alert.severity} SEVERITY
            </span>
            <span className="text-xs font-black text-black">
              {alert.category}
            </span>
          </div>
          <h2 className="text-lg font-black text-black leading-tight">
            {alert.title}
          </h2>
        </div>

        {/* Location & Coordinates — Gold Box */}
        <div className="rounded-2xl border border-[#85431E]/40 bg-[#BA7B3C]/30 p-3.5 mb-4 shadow-sm">
          <div className="flex items-start gap-2.5">
            <MapPin className="h-4 w-4 text-black shrink-0 mt-0.5 stroke-[2.5]" />
            <div>
              <div className="text-xs font-black text-black">
                {alert.locationName}
              </div>
              <div className="text-[11px] font-extrabold text-black/80 mt-0.5">
                {alert.state} {alert.district ? `• ${alert.district}` : ""}
              </div>
              <div className="flex items-center gap-3 mt-2 text-[10px] font-mono font-black text-black/80">
                <span>LAT: {alert.latitude.toFixed(4)}° N</span>
                <span>LNG: {alert.longitude.toFixed(4)}° E</span>
                {alert.affectedRadiusKm && <span>RADIUS: ~{alert.affectedRadiusKm} km</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Grid — Gold Boxes */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <div className="rounded-xl border border-[#85431E]/40 bg-[#BA7B3C]/30 p-3">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-black/80">
              <Clock className="h-3 w-3 stroke-[2.5]" /> Issued Time
            </div>
            <div className="text-xs font-black text-black mt-1">
              {formatDate(alert.issuedAt)}
            </div>
          </div>

          <div className="rounded-xl border border-[#85431E]/40 bg-[#BA7B3C]/30 p-3">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-black/80">
              <Clock className="h-3 w-3 stroke-[2.5]" /> Valid Until
            </div>
            <div className="text-xs font-black text-black mt-1">
              {formatDate(alert.expiresAt)}
            </div>
          </div>
        </div>

        {/* Issuing Authority — Gold Box */}
        <div className="rounded-2xl border border-[#85431E]/40 bg-[#BA7B3C]/30 p-3.5 mb-4 shadow-sm">
          <div className="flex items-center gap-2 mb-1 text-[10px] font-black uppercase text-black">
            <Building2 className="h-3.5 w-3.5 stroke-[2.5]" /> Official Issuing Authority
          </div>
          <div className="text-xs font-black text-black">
            {alert.issuingAuthority}
          </div>
          <div className="text-[11px] font-extrabold text-black/80 mt-0.5">
            Source: {alert.source}
          </div>
        </div>

        {/* Detailed Description — Gold Box */}
        <div className="rounded-2xl border border-[#85431E]/40 bg-[#BA7B3C]/30 p-3.5 mb-4 shadow-sm">
          <div className="text-[10px] font-black uppercase text-black mb-1.5">
            Hazard Description & Meteorological Synopsis
          </div>
          <p className="text-xs font-bold text-black leading-relaxed">
            {alert.description}
          </p>
        </div>

        {/* Recommended Actions — Gold Advisory Box */}
        {alert.recommendedAction && (
          <div className="rounded-2xl border border-[#85431E]/60 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] p-3.5 mb-6 shadow-sm">
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-black mb-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-black stroke-[2.5]" /> Recommended Safety Action
            </div>
            <p className="text-xs font-black text-black leading-relaxed">
              {alert.recommendedAction}
            </p>
          </div>
        )}

        {/* Action Buttons — Gold-Plated Buttons */}
        <div className="flex items-center gap-2.5 pt-2 border-t border-[#85431E]/30">
          {onFocusOnMap && (
            <button
              type="button"
              onClick={() => {
                onFocusOnMap(alert);
                onClose();
              }}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] px-4 py-2.5 text-xs font-black text-black shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_4px_10px_rgba(133,67,30,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5 stroke-[2.5]" />
              FOCUS ON MAP
            </button>
          )}

          {alert.sourceUrl && (
            <a
              href={alert.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#85431E]/50 bg-gradient-to-r from-[#F5DEBE] via-[#E8B478] to-[#D39858] px-4 py-2.5 text-xs font-black text-black hover:scale-105 transition-all shadow-xs"
            >
              <ExternalLink className="h-3.5 w-3.5 stroke-[2.5]" />
              VIEW SOURCE
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

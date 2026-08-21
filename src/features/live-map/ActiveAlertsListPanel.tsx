import * as React from "react";
import { Search, AlertTriangle, ChevronRight, MapPin } from "lucide-react";
import type { DisasterMapAlert } from "./types";

interface ActiveAlertsListPanelProps {
  alerts: DisasterMapAlert[];
  selectedAlertId: string | null;
  onSelectAlert: (alert: DisasterMapAlert) => void;
}

export function ActiveAlertsListPanel({
  alerts,
  selectedAlertId,
  onSelectAlert,
}: ActiveAlertsListPanelProps) {
  const [searchTerm, setSearchTerm] = React.useState("");

  const filteredAlerts = React.useMemo(() => {
    if (!searchTerm.trim()) return alerts;
    const term = searchTerm.toLowerCase();
    return alerts.filter(
      (a) =>
        a.title.toLowerCase().includes(term) ||
        a.state.toLowerCase().includes(term) ||
        a.category.toLowerCase().includes(term) ||
        (a.district && a.district.toLowerCase().includes(term))
    );
  }, [alerts, searchTerm]);

  const getTimeAgo = (dateStr?: string) => {
    if (!dateStr) return "recently";
    try {
      const diffMin = Math.round((Date.now() - new Date(dateStr).getTime()) / 60000);
      if (diffMin <= 1) return "Updated 1 min ago";
      if (diffMin < 60) return `Updated ${diffMin} min ago`;
      const diffHours = Math.round(diffMin / 60);
      return `Updated ${diffHours} hr ago`;
    } catch {
      return "Updated recently";
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity?.toUpperCase()) {
      case "CRITICAL":
        return { dot: "bg-red-700 shadow-xs animate-pulse", text: "text-red-950 font-black", label: "CRITICAL" };
      case "HIGH":
        return { dot: "bg-amber-800 shadow-xs", text: "text-amber-950 font-black", label: "HIGH" };
      case "MEDIUM":
        return { dot: "bg-yellow-800 shadow-xs", text: "text-yellow-950 font-black", label: "MEDIUM" };
      default:
        return { dot: "bg-emerald-800 shadow-xs", text: "text-emerald-950 font-black", label: "LOW" };
    }
  };

  return (
    <div className="flex flex-col h-full rounded-3xl border border-[#85431E]/60 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-4 sm:p-5 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_16px_36px_rgba(133,67,30,0.35)] backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#85431E]/30 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-600 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-700"></span>
          </span>
          <h3 className="text-xs font-black uppercase tracking-wider text-black">
            ACTIVE ALERTS ({filteredAlerts.length})
          </h3>
        </div>
        <span className="text-[10px] font-black text-black/80">
          RAKSHAK Early Warning Grid
        </span>
      </div>

      {/* Gold-Plated Search Input */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#2E120D]" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter state, district, or disaster..."
          className="w-full rounded-xl border border-[#85431E]/60 bg-[#BA7B3C]/40 pl-8 pr-3 py-1.5 text-xs font-black text-black placeholder:text-[#2E120D]/70 focus:outline-none focus:ring-1.5 focus:ring-[#85431E] shadow-inner"
        />
      </div>

      {/* Alerts List */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
        {filteredAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center p-4 rounded-2xl border border-[#85431E]/30 bg-[#BA7B3C]/20">
            <AlertTriangle className="h-6 w-6 text-[#2E120D] mb-2" />
            <p className="text-xs font-black text-black">No active warnings match query</p>
            <p className="text-[10px] font-bold text-black/70 mt-1">Try resetting the search keyword</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const badge = getSeverityBadge(alert.severity);
            const isSelected = selectedAlertId === alert.id;

            return (
              <button
                key={alert.id}
                type="button"
                onClick={() => onSelectAlert(alert)}
                style={{
                  background: isSelected
                    ? "linear-gradient(135deg, #FFFFFF 0%, #FFF4E5 25%, #E8B478 65%, #D39858 100%)"
                    : "linear-gradient(135deg, #FFF4E5 0%, #F5DEBE 22%, #E8B478 55%, #D39858 85%, #BA7B3C 100%)",
                  borderColor: isSelected ? "#85431E" : "rgba(133, 67, 30, 0.6)",
                  boxShadow: isSelected
                    ? "inset 0 2px 3px 0 rgba(255, 255, 255, 0.98), inset 0 -2px 3px 0 rgba(133, 67, 30, 0.35), 0 6px 20px 0 rgba(133, 67, 30, 0.45)"
                    : "inset 0 1.5px 2px 0 rgba(255, 255, 255, 0.85), inset 0 -1.5px 2px 0 rgba(133, 67, 30, 0.2), 0 4px 12px -1px rgba(133, 67, 30, 0.28)",
                }}
                className={`live-map-gold-alert-card group w-full text-left rounded-2xl p-3.5 border cursor-pointer select-none ${
                  isSelected ? "is-selected scale-[1.01]" : ""
                }`}
              >
                {/* Severity & State */}
                <div className="relative z-10 flex items-center justify-between mb-1.5">
                  <span className="flex items-center gap-1.5 text-[10px] font-black tracking-wider">
                    <span className={`h-2 w-2 rounded-full ${badge.dot}`} />
                    <span className={badge.text}>{badge.label}</span>
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-black text-[#111111]">
                    <MapPin className="h-3 w-3 stroke-[2.5] text-[#2E120D]" />
                    {alert.state}
                  </span>
                </div>

                {/* Title */}
                <div className="relative z-10 text-xs font-black text-[#111111] leading-snug line-clamp-2">
                  {alert.title}
                </div>

                {/* Time & Authority */}
                <div className="relative z-10 flex items-center justify-between mt-2.5 pt-2 border-t border-[#85431E]/25 text-[10px] font-extrabold text-[#2E120D]">
                  <span>{getTimeAgo(alert.updatedAt || alert.issuedAt)}</span>
                  <span className="flex items-center gap-0.5 text-[#111111] font-black group-hover:translate-x-0.5 transition-transform">
                    Details <ChevronRight className="h-3 w-3 stroke-[2.5]" />
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

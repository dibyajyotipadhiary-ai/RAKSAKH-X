import * as React from "react";
import {
  ShieldAlert,
  MapPin,
  Clock,
  Radio,
  CheckCircle2,
  Navigation,
  Eye,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { formatRelativeTime } from "@/lib/utils";
import type { DashboardAlert } from "@/data/mockDashboardData";
import type { UserCoordinates } from "@/hooks/useUserLocation";
import { calculateHaversineKm } from "@/hooks/useUserLocation";

interface NearestCriticalSituationProps {
  alerts: DashboardAlert[];
  userCoords: UserCoordinates | null;
  onSelectAlert: (alert: DashboardAlert) => void;
}

export function NearestCriticalSituation({
  alerts = [],
  userCoords,
  onSelectAlert,
}: NearestCriticalSituationProps) {
  const navigate = useNavigate();

  const safeAlerts = Array.isArray(alerts) ? alerts.filter(Boolean) : [];

  // Find nearest verified critical/high event
  const nearestEvent = React.useMemo(() => {
    const criticals = safeAlerts.filter((a) => {
      const s = (a?.severity || "").toLowerCase();
      return s === "critical" || s === "high" || s === "severe";
    });

    if (criticals.length === 0) return null;

    if (!userCoords || typeof userCoords.latitude !== "number" || typeof userCoords.longitude !== "number") {
      return {
        alert: criticals[0],
        distanceKm: null,
      };
    }

    let minDistance = Infinity;
    let closestAlert: DashboardAlert | null = null;

    for (const a of criticals) {
      if (a.coordinates?.lat && a.coordinates?.lng) {
        const dist = calculateHaversineKm(
          userCoords.latitude,
          userCoords.longitude,
          a.coordinates.lat,
          a.coordinates.lng
        );
        if (dist < minDistance) {
          minDistance = dist;
          closestAlert = a;
        }
      }
    }

    if (closestAlert && minDistance !== Infinity) {
      return {
        alert: closestAlert,
        distanceKm: minDistance,
      };
    }

    return {
      alert: criticals[0],
      distanceKm: null,
    };
  }, [alerts, userCoords]);

  if (!nearestEvent) {
    return (
      <Card
        className="relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3.5 sm:p-4 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] select-none text-black"
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      >
        {/* Specular top highlight border overlay */}
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border border-black/30 shadow-xs">
              <CheckCircle2 className="h-5 w-5 text-[#E8C89A]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-black">
                  ⚠️ NEAREST CRITICAL SITUATION
                </span>
              </div>
              <h3 className="text-sm font-black text-black mt-0.5">
                NO ACTIVE CRITICAL EVENT NEAR YOUR LOCATION
              </h3>
              <p className="text-xs text-black font-bold mt-0.5">
                Your monitored perimeter is clear of severe disaster warnings.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/live-map")}
            className="rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 text-xs font-black text-black shadow-xs active:scale-95 transition-all self-start sm:self-auto cursor-pointer"
          >
            Open Live Radar
          </Button>
        </div>
      </Card>
    );
  }

  const { alert, distanceKm } = nearestEvent;
  const isCritical = (alert.severity || "").toLowerCase() === "critical";

  return (
    <Card
      className="relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3.5 sm:p-4 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] select-none text-black"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Left: Emergency Status & Distance */}
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-700 text-white shadow-xs border border-red-800">
            <ShieldAlert className="h-5 w-5 animate-pulse" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1">
                <Radio className="h-3 w-3 text-red-800 animate-pulse" />
                NEAREST CRITICAL SITUATION
              </span>

              {isCritical ? (
                <span className="rounded-full bg-red-700 px-2 py-0.5 text-[9px] font-black text-white shadow-2xs">
                  CRITICAL
                </span>
              ) : (
                <span className="rounded-full bg-amber-700 px-2 py-0.5 text-[9px] font-black text-white shadow-2xs">
                  HIGH SEVERITY
                </span>
              )}

              {typeof distanceKm === "number" && (
                <span className="rounded-full bg-black/12 px-2.5 py-0.5 text-[10px] font-black text-black border border-black/25 font-mono shadow-inner">
                  📍 {distanceKm.toFixed(1)} km away
                </span>
              )}
            </div>

            <h3 className="text-sm sm:text-base font-black text-black leading-snug">
              {alert.title || "Severe Disaster Advisory in Sector"}
            </h3>

            <p className="text-xs text-black font-bold leading-relaxed line-clamp-2 max-w-2xl">
              {alert.summary || "Emergency response protocol activated by State Operations Center."}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold text-black pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3 text-black stroke-[2.5]" />
                {alert.state || "National"} {alert.district ? `(${alert.district})` : ""}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-mono">
                <Clock className="h-3 w-3 text-black stroke-[2.5]" />
                {formatRelativeTime(alert.timestamp || new Date().toISOString())}
              </span>
              <span>•</span>
              <span className="font-mono">Issued by: {alert.issuedBy || "NDMA"}</span>
            </div>
          </div>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
          <Button
            size="sm"
            onClick={() => onSelectAlert(alert)}
            className="gap-1.5 rounded-xl border border-black/30 bg-black text-[#E8C89A] hover:bg-black/90 text-xs font-black shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 text-[#E8C89A]" />
            View Bulletin
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/live-map")}
            className="gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 text-xs font-black text-black shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            <Navigation className="h-3.5 w-3.5 text-black" />
            Track on Map
          </Button>
        </div>
      </div>
    </Card>
  );
}

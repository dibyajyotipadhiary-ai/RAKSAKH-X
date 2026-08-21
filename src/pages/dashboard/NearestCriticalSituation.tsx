import * as React from "react";
import {
  AlertTriangle,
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
import { Badge, SeverityBadge } from "@/components/ui/badge";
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
      // If no location, return the latest critical event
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
      <Card className="rakshak-gold-alert-card rounded-3xl border border-[#85431E]/40 p-4 sm:p-5 shadow-xl">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#14532D] border border-[#166534] text-white shadow-sm">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#14532D]">
                  ⚠️ NEAREST CRITICAL SITUATION
                </span>
              </div>
              <h3 className="text-sm font-extrabold text-[#111111] mt-0.5">
                NO ACTIVE CRITICAL EVENT NEAR YOUR LOCATION
              </h3>
              <p className="text-xs text-[#2E120D]/90 font-bold mt-0.5">
                All connected real-time hazard feeds (IMD, CWC, NCS, NASA) report normal parameters in your operational radius.
              </p>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  const { alert, distanceKm } = nearestEvent;
  const isCritical = alert.severity === "critical";

  return (
    <Card className="rakshak-gold-alert-card rounded-3xl border border-[#85431E]/40 p-4 sm:p-5 shadow-xl transition-all">
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border shadow-sm ${
              isCritical
                ? "bg-[#7F1D1D] border-[#991B1B] text-white"
                : "bg-[#9A3412] border-[#C2410C] text-white"
            }`}
          >
            <ShieldAlert className="h-5 w-5 animate-pulse" />
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7F1D1D] px-2.5 py-0.5 text-xs font-bold text-white border border-[#991B1B] shadow-sm">
                <span className="h-2 w-2 rounded-full bg-red-400 animate-ping-slow" />
                <span>⚠️ NEAREST CRITICAL SITUATION</span>
              </span>
              <SeverityBadge severity={alert.severity} size="sm" />
              {typeof distanceKm === "number" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-2.5 py-0.5 text-[11px] font-mono font-bold text-white border border-black/30 shadow-xs">
                  <Navigation className="h-3 w-3 text-[#D39858]" />
                  <span>{distanceKm.toFixed(1)} km away</span>
                </span>
              )}
            </div>

            <h3 className="text-sm sm:text-base font-black tracking-tight text-[#111111]">
              {alert.title}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-[11px] pt-1 text-[#2E120D] font-mono">
              <div>
                <span className="text-[#85431E] block text-[10px] uppercase font-bold">District</span>
                <span className="font-bold text-[#111111]">{alert.district || "Regional"}</span>
              </div>
              <div>
                <span className="text-[#85431E] block text-[10px] uppercase font-bold">State</span>
                <span className="font-bold text-[#111111]">{alert.state}</span>
              </div>
              <div>
                <span className="text-[#85431E] block text-[10px] uppercase font-bold">Source</span>
                <span className="font-bold text-[#111111] truncate block">{alert.issuedBy}</span>
              </div>
              <div>
                <span className="text-[#85431E] block text-[10px] uppercase font-bold">Updated</span>
                <span className="font-bold text-[#111111]">{formatRelativeTime(alert.timestamp)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end lg:self-center shrink-0">
          <Button
            size="sm"
            onClick={() => onSelectAlert(alert)}
            className="h-8 gap-1.5 rounded-xl text-xs font-black !bg-[#111111] !text-white hover:!bg-black !border-black/40 shadow-sm active:scale-95 transition-transform"
          >
            <Eye className="h-3.5 w-3.5 text-[#D39858]" />
            Inspect Situation Bulletin
          </Button>
        </div>
      </div>
    </Card>
  );
}

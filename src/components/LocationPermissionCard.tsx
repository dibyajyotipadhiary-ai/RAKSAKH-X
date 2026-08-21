import * as React from "react";
import {
  MapPin,
  Navigation,
  Shield,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  X,
  Compass,
  Radio,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserLocationHookState } from "@/hooks/useUserLocation";

interface LocationPermissionCardProps {
  location: UserLocationHookState;
  onDismiss?: () => void;
  onFocusMap?: () => void;
  className?: string;
  compact?: boolean;
}

export function LocationPermissionCard({
  location,
  onDismiss,
  onFocusMap,
  className = "",
  compact = false,
}: LocationPermissionCardProps) {
  const {
    coords,
    accuracy,
    permissionStatus,
    areaInfo,
    isLoading,
    isWatching,
    lastUpdated,
    error,
    source,
    requestLocation,
    toggleFollowMode,
  } = location;

  const [dismissed, setDismissed] = React.useState(false);

  if (dismissed) return null;

  // 1. Loading / Detecting State
  if (isLoading) {
    return (
      <div
        className={`rakshak-gold-alert-card relative overflow-hidden rounded-3xl border border-[#85431E]/40 p-5 shadow-2xl transition-all ${className}`}
      >
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2E120D] border border-[#85431E]/50 text-[#D39858] shadow-sm">
              <RefreshCw className="h-5 w-5 animate-spin text-[#D39858]" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#85431E] animate-pulse">
                  DETECTING YOUR LOCATION...
                </span>
              </div>
              <p className="text-xs text-[#2E120D] font-bold">
                Querying browser GPS & device hardware telemetry for high-accuracy geo-positioning.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Permission Prompt / Not Yet Granted State
  if (permissionStatus === "prompt" && !coords) {
    return (
      <div
        className={`rakshak-gold-alert-card relative overflow-hidden rounded-3xl border border-[#85431E]/40 p-5 shadow-2xl transition-all ${className}`}
      >
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2E120D] border border-[#85431E]/50 text-[#D39858] shadow-sm">
              <MapPin className="h-5 w-5 animate-bounce text-[#D39858]" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black tracking-tight text-[#111111]">
                  Enable <span className="text-[#14532D] font-black live-text">Live</span> Location
                </h3>
                <span className="rounded-full bg-[#14532D] px-2.5 py-0.5 text-[10px] font-black text-white border border-[#166534] shadow-xs">
                  REAL DEVICE GPS
                </span>
              </div>
              <p className="text-xs text-[#2E120D] font-bold leading-relaxed max-w-xl">
                RAKSHAK-X needs your location to provide nearby disaster intelligence, shelters, alerts and emergency assistance.
              </p>
            </div>
          </div>

          {onDismiss && (
            <button
              type="button"
              onClick={() => {
                setDismissed(true);
                onDismiss();
              }}
              className="rounded-xl p-1 text-[#2E120D] hover:bg-black/10 hover:text-black cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#85431E]/30 pt-3">
          <div className="flex items-center gap-2 text-[11px] text-[#2E120D] font-bold font-mono">
            <Shield className="h-3.5 w-3.5 text-[#14532D]" />
            <span>Browser Geolocation API (Never shared or mocked)</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDismissed(true);
                if (onDismiss) onDismiss();
              }}
              className="h-8 rounded-xl px-3.5 text-xs font-bold !bg-[#2E120D] !text-white hover:!bg-[#111111] !border-[#85431E]/50 shadow-xs cursor-pointer"
            >
              Not Now
            </Button>
            <Button
              size="sm"
              disabled={isLoading}
              onClick={() => requestLocation(true)}
              className="h-8 gap-1.5 rounded-xl px-4 text-xs font-bold shadow-xs !bg-[#111111] !text-white hover:!bg-black !border-black/40 cursor-pointer"
            >
              {isLoading ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#D39858]" />
              ) : (
                <Navigation className="h-3.5 w-3.5 text-[#D39858]" />
              )}
              Allow Location
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Permission Denied State
  if (permissionStatus === "denied") {
    return (
      <div
        className={`rakshak-gold-alert-card relative overflow-hidden rounded-3xl border border-[#7F1D1D]/40 p-5 shadow-xl ${className}`}
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#7F1D1D] border border-[#991B1B] text-white">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-[#111111]">
                LOCATION ACCESS DENIED
              </h3>
              <p className="text-xs text-[#2E120D] font-bold mt-0.5 max-w-lg">
                Enable location permission in your browser settings to access nearby disaster intelligence.
              </p>
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => requestLocation(true)}
            className="gap-1.5 rounded-xl font-bold text-xs shrink-0 !bg-[#111111] !text-white hover:!bg-black !border-black/40 shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <Navigation className="h-3.5 w-3.5 text-[#D39858]" />
            TRY AGAIN
          </Button>
        </div>
      </div>
    );
  }

  // 4. Location Unavailable State
  if (permissionStatus === "unavailable" || (error && !coords)) {
    return (
      <div
        className={`rakshak-gold-alert-card relative overflow-hidden rounded-3xl border border-[#85431E]/40 p-5 shadow-xl ${className}`}
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#2E120D] border border-[#85431E]/50 text-[#D39858]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-[#111111]">
                LOCATION UNAVAILABLE
              </h3>
              <p className="text-xs text-[#2E120D] font-bold mt-0.5">
                Your device location could not be determined. Check device location services and browser permissions.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => requestLocation(true)}
            className="gap-1.5 rounded-xl font-bold text-xs shrink-0 !bg-[#111111] !text-white hover:!bg-black !border-black/40 shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#D39858]" />
            TRY AGAIN
          </Button>
        </div>
      </div>
    );
  }

  // 5. Granted & Verified Location State
  if (coords) {
    const accuracyLabel = typeof accuracy === "number" ? `±${accuracy} m` : "±-- m";

    return (
      <div
        className={`rakshak-gold-alert-card relative overflow-hidden rounded-3xl border border-[#85431E]/40 p-4.5 shadow-xl transition-all ${className}`}
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2E120D] border border-[#85431E]/50 text-[#D39858] shadow-sm">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#14532D] flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#166534] animate-ping" />
                  ● LOCATION VERIFIED
                </span>
                <span
                  className="text-[10px] font-mono font-black rounded-full px-2 py-0.5 bg-[#BA7B3C]/20 border border-[#85431E]/30 text-[#111111]"
                >
                  LOCATION ACCURACY: {accuracyLabel}
                </span>
                {isWatching && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#14532D] px-2 py-0.5 text-[9px] font-black text-white border border-[#166534]">
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                    LIVE TRACKING
                  </span>
                )}
              </div>

              <div className="text-sm font-black text-[#111111] mt-0.5">
                {areaInfo?.district && areaInfo?.state ? (
                  <span>
                    {areaInfo.locality && `${areaInfo.locality}, `}
                    {areaInfo.district}, <span className="text-[#85431E] font-black">{areaInfo.state}</span>
                    {areaInfo.country && ` • ${areaInfo.country}`}
                  </span>
                ) : (
                  <span>
                    {coords.latitude.toFixed(6)}°N, {coords.longitude.toFixed(6)}°E
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-mono text-[#2E120D] font-bold mt-1">
                <span>
                  Coords: <strong className="text-[#111111] font-black">{coords.latitude.toFixed(5)}°N, {coords.longitude.toFixed(5)}°E</strong>
                </span>
                <span>•</span>
                <span>Source: {source}</span>
                {lastUpdated && (
                  <>
                    <span>•</span>
                    <span>Updated: {lastUpdated.toLocaleTimeString("en-IN", { hour12: false })}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toggleFollowMode()}
              className={`h-8 gap-1.5 rounded-xl text-xs font-black !border-[#85431E]/60 !bg-gradient-to-r !from-[#FFF4E5] !via-[#E8B478] !to-[#D39858] !text-[#111111] shadow-[inset_0_1px_2px_rgba(255,255,255,0.7),0_2px_6px_rgba(133,67,30,0.2)] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer ${
                isWatching ? "!border-[#166534] !bg-gradient-to-r !from-emerald-200 !via-emerald-400 !to-emerald-500 !text-emerald-950" : ""
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${isWatching ? "text-emerald-900 animate-pulse" : "text-[#451A03]"}`} />
              {isWatching ? "Stop Tracking" : "Live Location Track"}
            </Button>

            {onFocusMap && (
              <Button
                size="sm"
                onClick={onFocusMap}
                className="h-8 gap-1.5 rounded-xl text-xs font-black !border-[#85431E]/60 !bg-gradient-to-r !from-[#FFF4E5] !via-[#E8B478] !to-[#D39858] !text-[#111111] shadow-[inset_0_1px_2px_rgba(255,255,255,0.7),0_2px_6px_rgba(133,67,30,0.2)] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
              >
                <Navigation className="h-3.5 w-3.5 text-[#451A03]" />
                Center on Map
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
}

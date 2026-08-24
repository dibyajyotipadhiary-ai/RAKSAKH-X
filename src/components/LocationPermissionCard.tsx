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
        className={`relative overflow-hidden rounded-[2rem] border border-black/20 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 sm:p-5 shadow-lg select-none text-black ${className}`}
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      >
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border border-black/30 shadow-xs">
              <RefreshCw className="h-5 w-5 animate-spin text-[#E8C89A]" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-black">
                  DETECTING YOUR LOCATION...
                </span>
              </div>
              <p className="text-xs text-black/80 font-bold">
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
        className={`relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 sm:p-5 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] select-none text-black ${className}`}
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      >
        {/* Specular top highlight border overlay */}
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border border-black/30 shadow-xs">
              <MapPin className="h-5 w-5 animate-bounce text-[#E8C89A]" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-black tracking-tight text-black uppercase">
                  Enable Live Location
                </h3>
                <span className="rounded-full bg-black/12 px-2.5 py-0.5 text-[10px] font-black text-black border border-black/25 shadow-inner">
                  REAL DEVICE GPS
                </span>
              </div>
              <p className="text-xs text-black font-bold leading-relaxed max-w-xl">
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
              className="rounded-xl p-1 text-black/70 hover:bg-black/10 hover:text-black cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="relative z-10 mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-black/20 pt-3">
          <div className="flex items-center gap-1.5 text-[11px] text-black font-bold font-mono">
            <Shield className="h-3.5 w-3.5 text-black" />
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
              className="h-8 rounded-xl px-3.5 text-xs font-black border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black hover:brightness-105 shadow-xs cursor-pointer"
            >
              Not Now
            </Button>
            <Button
              size="sm"
              disabled={isLoading}
              onClick={() => requestLocation(true)}
              className="h-8 gap-1.5 rounded-xl px-4 text-xs font-black shadow-xs bg-black text-[#E8C89A] hover:bg-black/90 cursor-pointer"
            >
              {isLoading ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#E8C89A]" />
              ) : (
                <Navigation className="h-3.5 w-3.5 text-[#E8C89A]" />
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
        className={`relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 sm:p-5 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] select-none text-black ${className}`}
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      >
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-700 text-white shadow-xs">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-black uppercase">
                LOCATION ACCESS DENIED
              </h3>
              <p className="text-xs text-black font-bold mt-0.5 max-w-lg">
                Enable location permission in your browser settings to access nearby disaster intelligence.
              </p>
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => requestLocation(true)}
            className="gap-1.5 rounded-xl font-black text-xs shrink-0 bg-black text-[#E8C89A] hover:bg-black/90 shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <Navigation className="h-3.5 w-3.5 text-[#E8C89A]" />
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
        className={`relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 sm:p-5 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] select-none text-black ${className}`}
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      >
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-black uppercase">
                LOCATION UNAVAILABLE
              </h3>
              <p className="text-xs text-black font-bold mt-0.5">
                Your device location could not be determined. Check device location services and browser permissions.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => requestLocation(true)}
            className="gap-1.5 rounded-xl font-black text-xs shrink-0 border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 text-black shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5 text-black" />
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
        className={`relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3.5 sm:p-4 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] transition-all select-none text-black ${className}`}
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      >
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] shadow-xs border border-black/30">
              <CheckCircle2 className="h-5 w-5 text-[#E8C89A]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-800 animate-ping" />
                  ● LOCATION VERIFIED
                </span>
                <span className="text-[10px] font-mono font-black rounded-full px-2.5 py-0.5 bg-black/12 border border-black/25 text-black shadow-inner">
                  ACCURACY: {accuracyLabel}
                </span>
                {isWatching && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/12 px-2.5 py-0.5 text-[9px] font-black text-black border border-black/25 shadow-inner">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-800 animate-pulse" />
                    LIVE TRACKING
                  </span>
                )}
              </div>

              <div className="text-sm font-black text-black mt-0.5">
                {areaInfo?.district && areaInfo?.state ? (
                  <span>
                    {areaInfo.locality && `${areaInfo.locality}, `}
                    {areaInfo.district}, <span className="text-black font-black">{areaInfo.state}</span>
                    {areaInfo.country && ` • ${areaInfo.country}`}
                  </span>
                ) : (
                  <span>
                    {coords.latitude.toFixed(6)}°N, {coords.longitude.toFixed(6)}°E
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-mono text-black font-bold mt-0.5">
                <span>
                  Coords: <strong className="text-black font-black">{coords.latitude.toFixed(5)}°N, {coords.longitude.toFixed(5)}°E</strong>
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
              className={`h-8 gap-1.5 rounded-xl text-xs font-black border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 text-black shadow-xs active:scale-95 transition-all cursor-pointer ${
                isWatching ? "border-black bg-black text-[#E8C89A]" : ""
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${isWatching ? "text-[#E8C89A] animate-pulse" : "text-black"}`} />
              {isWatching ? "Stop Tracking" : "Live Track"}
            </Button>

            {onFocusMap && (
              <Button
                size="sm"
                onClick={onFocusMap}
                className="h-8 gap-1.5 rounded-xl text-xs font-black border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 text-black shadow-xs active:scale-95 transition-all cursor-pointer"
              >
                <Navigation className="h-3.5 w-3.5 text-black" />
                Center Map
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
}

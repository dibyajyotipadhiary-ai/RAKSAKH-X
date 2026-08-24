import * as React from "react";
import {
  X,
  PhoneCall,
  ShieldAlert,
  Flame,
  HeartPulse,
  Radio,
  AlertTriangle,
  Siren,
  Phone,
  CheckCircle2,
  HelpCircle,
  ExternalLink,
  MapPin,
  Copy,
  Navigation,
} from "lucide-react";
import { useUiStore } from "@/stores";
import { toast } from "@/stores/toastStore";
import { useUserLocation } from "@/hooks/useUserLocation";
import "./emergency-sos-modal.css";

interface EmergencyServiceItem {
  id: string;
  name: string;
  category: string;
  number: string;
  description: string;
  icon: React.ElementType;
  badge: string;
}

const EMERGENCY_SERVICES: EmergencyServiceItem[] = [
  {
    id: "police",
    name: "Police",
    category: "Law Enforcement & Security",
    number: "100",
    description: "Immediate police response, crime reporting, public safety & PCR van dispatch.",
    icon: ShieldAlert,
    badge: "24/7 PATROL",
  },
  {
    id: "fire",
    name: "Fire & Rescue",
    category: "Firefighting & Disaster Relief",
    number: "101",
    description: "Fire suppression, building evacuation, chemical hazard rescue & emergency extraction.",
    icon: Flame,
    badge: "FIRE BRIGADE",
  },
  {
    id: "ambulance",
    name: "Ambulance",
    category: "Medical Emergencies & Trauma Care",
    number: "108",
    description: "Critical trauma response, ALS/BLS paramedic transport & hospital routing.",
    icon: HeartPulse,
    badge: "MEDICAL EMS",
  },
  {
    id: "unified",
    name: "Unified Emergency",
    category: "All-in-One National Helpline",
    number: "112",
    description: "Single pan-India emergency number for Police, Fire, Health & Disaster response.",
    icon: Siren,
    badge: "PAN-INDIA 112",
  },
];

export function EmergencySosModal() {
  const { emergencySosOpen, setEmergencySosOpen } = useUiStore();
  const userLocation = useUserLocation();
  const [isClosing, setIsClosing] = React.useState<boolean>(false);
  const [confirmService, setConfirmService] = React.useState<EmergencyServiceItem | null>(null);

  const handleClose = React.useCallback(() => {
    setIsClosing(true);
    setConfirmService(null);
    setTimeout(() => {
      setEmergencySosOpen(false);
      setIsClosing(false);
    }, 260);
  }, [setEmergencySosOpen]);

  // Keyboard navigation & Escape
  React.useEffect(() => {
    if (!emergencySosOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (confirmService) {
          setConfirmService(null);
        } else {
          handleClose();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [emergencySosOpen, confirmService, handleClose]);

  if (!emergencySosOpen) return null;

  const isMobile =
    typeof navigator !== "undefined" &&
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );

  const handleInitiateCall = (service: EmergencyServiceItem) => {
    setConfirmService(service);
  };

  const handleExecuteCall = (number: string, name: string) => {
    if (!isMobile) {
      toast.info(
        `Dialing ${number} (${name}). Use a mobile device to place a direct phone call.`
      );
    } else {
      toast.success(`Connecting to ${name} (${number})...`);
    }

    // Trigger standard mobile dialer action
    window.location.href = `tel:${number}`;
    setConfirmService(null);
  };

  const handleCopyLocation = () => {
    if (userLocation.coords) {
      const text = `SOS Emergency Location: ${userLocation.coords.latitude.toFixed(6)}°N, ${userLocation.coords.longitude.toFixed(6)}°E (Accuracy: ±${userLocation.accuracy ?? 10}m) • Address: ${userLocation.areaInfo?.formattedAddress || "Device GPS Location"}`;
      navigator.clipboard?.writeText?.(text);
      toast.success("GPS Coordinates Copied", {
        description: "Ready to paste or share with emergency dispatchers.",
      });
    } else {
      userLocation.requestLocation(true);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/75 emergency-sos-backdrop transition-opacity duration-300 ${
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-sos-title"
      onClick={handleClose}
    >
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 h-[450px] w-[450px] rounded-full bg-red-600/15 blur-[160px]" />
        <div className="absolute bottom-1/4 right-1/4 h-[500px] w-[500px] rounded-full bg-[#85431E]/30 blur-[180px]" />
      </div>

      {/* Main Gold-Plated Emergency Modal Container */}
      <div
        className={`emergency-sos-panel relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[2.25rem] p-6 sm:p-8 md:p-9 shadow-2xl transition-transform duration-300 ${
          isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Specular light sweep */}
        <div className="emergency-sos-sweep" />

        {/* Specular top bevel */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/90 to-transparent" />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close Emergency SOS Panel"
          className="absolute top-5 right-5 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[#85431E]/40 bg-black/15 text-[#111111] transition-all hover:bg-black hover:text-white hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header Section */}
        <div className="relative z-20 flex flex-col items-center text-center space-y-2 mb-6">
          {/* Glowing Red Emergency Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-red-600/60 bg-red-600/20 px-4 py-1.5 backdrop-blur-md shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-80" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-600" />
            </span>
            <span className="text-[11px] font-black tracking-widest text-red-950 uppercase">
              CRITICAL DISASTER & HELPLINE RESPONSE
            </span>
          </div>

          <h2
            id="emergency-sos-title"
            className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-[#111111] uppercase flex items-center gap-2.5"
          >
            <Siren className="h-7 w-7 sm:h-8 sm:w-8 text-red-600 shrink-0 stroke-[2.5]" />
            <span>EMERGENCY SOS SERVICES</span>
          </h2>

          <p className="text-xs sm:text-sm font-black tracking-wide text-black max-w-lg">
            Immediate 24/7 Central Dispatch • Direct Telephony Link to State & National Response Forces
          </p>

          <div className="w-full max-w-xs h-0.5 my-1 bg-gradient-to-r from-transparent via-black/30 to-transparent" />
        </div>

        {/* Primary Action: High-Priority CALL 112 Banner */}
        <div className="relative z-20 mb-4 overflow-hidden rounded-2xl border border-red-600 bg-red-600 p-4 sm:p-5 shadow-xl text-white">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black/20 text-white shadow-lg border border-white/40 animate-pulse">
                <PhoneCall className="h-6 w-6 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-base sm:text-lg font-black tracking-tight text-white uppercase">
                    UNIFIED EMERGENCY HELPLINE
                  </span>
                  <span className="rounded-md bg-white/20 border border-white/40 px-2 py-0.5 text-[10px] font-mono font-black text-white">
                    DIAL 112
                  </span>
                </div>
                <p className="text-xs text-white/90 font-bold mt-0.5">
                  Single Pan-India Integrated Disaster, Police, Fire & Medical Network
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                handleInitiateCall({
                  id: "unified-main",
                  name: "Unified Emergency Services",
                  category: "Pan-India Integrated Helpline",
                  number: "112",
                  description: "Centralized rapid dispatch for Police, Fire, Ambulance & NDRF forces.",
                  icon: Siren,
                  badge: "PRIMARY SOS",
                })
              }
              className="emergency-call-112-btn inline-flex items-center gap-2 rounded-xl bg-black text-[#E8C89A] px-5 py-3 text-sm font-black shadow-lg hover:bg-black/90 transition-all hover:scale-105 active:scale-95 border border-black/40 cursor-pointer shrink-0"
              aria-label="Call 112 Unified Emergency"
            >
              <Phone className="h-4 w-4 stroke-[3] text-[#E8C89A]" />
              <span>CALL 112 NOW</span>
            </button>
          </div>
        </div>

        {/* Real Device Location Transmission Card */}
        <div className="relative z-20 mb-4 rounded-2xl border border-black/25 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] p-3.5 sm:p-4 text-xs text-black">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black text-[#E8C89A] border border-black/30">
                <MapPin className="h-4 w-4 text-[#E8C89A]" />
              </div>
              <div>
                <div className="flex items-center gap-2 font-black text-black">
                  <span>YOUR PHYSICAL GPS TELEMETRY</span>
                  {userLocation.coords && (
                    <span className="text-[10px] font-mono text-emerald-900 font-bold">
                      (ACCURACY: ±{userLocation.accuracy ?? 15}m)
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-mono font-bold text-black/85 mt-0.5">
                  {userLocation.coords ? (
                    <span>
                      {userLocation.coords.latitude.toFixed(6)}°N, {userLocation.coords.longitude.toFixed(6)}°E
                      {userLocation.areaInfo?.district && ` • ${userLocation.areaInfo.district}, ${userLocation.areaInfo.state}`}
                    </span>
                  ) : (
                    <span>Location not yet acquired. Tap to detect coordinates.</span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyLocation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-black/30 bg-black text-[#E8C89A] px-3.5 py-1.5 text-xs font-black shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer self-start sm:self-auto"
            >
              {userLocation.coords ? (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#E8C89A]" />
                  <span>Copy Coordinates</span>
                </>
              ) : (
                <>
                  <Navigation className="h-3.5 w-3.5 text-[#E8C89A]" />
                  <span>Acquire GPS</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4 Individual Service Cards Grid */}
        <div className="relative z-20 grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {EMERGENCY_SERVICES.map((srv) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.id}
                className="rounded-2xl p-3.5 border border-black/25 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] shadow-xs text-black flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 border-b border-black/15 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs">
                        <Icon className="h-4 w-4 text-[#E8C89A] stroke-[2.5]" />
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-black text-black leading-tight">
                          {srv.name}
                        </h3>
                        <p className="text-[10px] font-bold text-black/75">
                          {srv.category}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono text-sm sm:text-base font-black text-white bg-red-600 px-2 py-0.5 rounded-lg shadow-2xs">
                      {srv.number}
                    </span>
                  </div>

                  <p className="text-xs text-black/85 font-bold leading-relaxed mt-2">
                    {srv.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-black/15 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono font-black text-black/80">
                    {srv.badge}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleInitiateCall(srv)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 text-white px-3 py-1 text-xs font-black hover:bg-red-700 transition-all shadow-xs border border-red-700 cursor-pointer active:scale-95"
                    aria-label={`Call ${srv.name} at ${srv.number}`}
                  >
                    <Phone className="h-3 w-3 text-white stroke-[2.5]" />
                    <span>CALL {srv.number}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop / Device Helper Advice */}
        <div className="relative z-20 flex items-start gap-2 rounded-xl bg-black/10 border border-black/20 p-2.5 text-[11px] font-bold text-black">
          <HelpCircle className="h-4 w-4 text-[#85431E] shrink-0 mt-0.5" />
          <p className="leading-snug">
            <strong>Direct Telephony Notice:</strong> On Android & iOS smartphones, tapping Call will directly launch your native phone dialer with the emergency helpline prefilled. On desktop computers, your system VoIP / dialer application will be triggered.
          </p>
        </div>

        {/* =========================================================================
            SAFETY CONFIRMATION DIALOG (PROMPT BEFORE CALLING)
           ========================================================================= */}
        {confirmService && (
          <div
            className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setConfirmService(null)}
          >
            <div
              className="relative w-full max-w-sm rounded-3xl border border-[#85431E]/60 bg-gradient-to-b from-[#FFF4E5] to-[#E9BE8D] p-5 sm:p-6 shadow-2xl text-center space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-600/40 border border-red-400/40">
                <AlertTriangle className="h-6 w-6 stroke-[2.5]" />
              </div>

              <div>
                <h4 className="text-lg font-black text-[#111111]">
                  Call Emergency Services ({confirmService.number})?
                </h4>
                <p className="text-xs font-bold text-[#34150F] mt-1">
                  You are about to connect to <strong>{confirmService.name}</strong> ({confirmService.number}).
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmService(null)}
                  className="px-4 py-2 rounded-xl border border-[#85431E]/40 bg-black/10 text-xs font-black text-[#111111] hover:bg-black/20 transition-all cursor-pointer"
                >
                  Cancel
                </button>

                <a
                  href={`tel:${confirmService.number}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleExecuteCall(confirmService.number, confirmService.name);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-red-600 text-xs font-black text-white hover:bg-red-700 shadow-md shadow-red-600/40 transition-all active:scale-95 cursor-pointer"
                  aria-label={`Confirm call to ${confirmService.number}`}
                >
                  <Phone className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>Call {confirmService.number}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

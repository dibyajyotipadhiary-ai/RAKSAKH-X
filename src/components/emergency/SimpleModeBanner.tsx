/**
 * src/components/emergency/SimpleModeBanner.tsx
 *
 * RAKSHAK-X Simple Emergency Mode Interface.
 * Premium Whiskey Sour Gold (#E8C89A → #D49D60 → #BA7B3C) Golden Metallic Styling.
 * Typography: Palatino Linotype + Black (#000000).
 * Accessible, 1-Touch Rapid Emergency Grid.
 */

import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  Siren,
  Building2,
  Shield,
  CloudRain,
  Bell,
  X,
  Map,
  HelpCircle,
  BookOpen,
  MapPin,
  Radio,
} from "lucide-react";
import { useUiStore } from "@/stores";
import { useLocationStore } from "@/stores/locationStore";
import { toast } from "@/stores/toastStore";
import { announceAction } from "@/services/voice";

export function SimpleModeBanner() {
  const {
    simpleMode,
    setSimpleMode,
    setEmergencySosOpen,
    setHelpGuideOpen,
  } = useUiStore();
  const locationState = useLocationStore();
  const navigate = useNavigate();

  if (!simpleMode) return null;

  const currentArea =
    locationState.areaInfo?.locality ||
    locationState.areaInfo?.district ||
    locationState.areaInfo?.state ||
    "Bhubaneswar, Odisha (National Grid Node)";

  const handleExit = () => {
    setSimpleMode(false);
    toast.info("Returned to Standard Command Dashboard");
  };

  return (
    <section
      className="relative z-30 mb-6 rounded-3xl border-2 border-black/20 p-4 sm:p-6 text-black shadow-[0_20px_50px_rgba(0,0,0,0.2),0_0_30px_rgba(212,157,96,0.25),inset_0_1.5px_2px_rgba(255,255,255,0.7),inset_0_-1.5px_2px_rgba(0,0,0,0.15)] animate-fade-in select-none"
      style={{
        background: "linear-gradient(135deg, #E8C89A 0%, #D49D60 48%, #BA7B3C 100%)",
        fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
      }}
      role="region"
      aria-label="Simple Emergency Response Mode"
    >
      {/* Specular Champagne Top Accent Line */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-85" />

      {/* =========================================================================
          HEADER: STATUS & EXIT CONTROL
         ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/15">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] p-0.5 shadow-md shadow-black/20 border border-black/30">
            <Radio className="h-5 w-5 text-[#E8C89A] animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-black tracking-wider uppercase text-black">
                SIMPLE EMERGENCY MODE
              </h2>
              <span className="rounded-full bg-white/70 text-black border border-black/25 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider shadow-xs">
                RAPID ACCESS ACTIVE
              </span>
            </div>
            <p className="text-xs text-black/85 font-bold mt-0.5 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-black shrink-0" />
              <span>
                Location: <strong className="text-black font-black">{currentArea}</strong>
              </span>
            </p>
          </div>
        </div>

        {/* Exit Button */}
        <button
          type="button"
          onClick={handleExit}
          aria-label="Exit Simple Mode and return to full command dashboard"
          className="self-start sm:self-center flex items-center gap-2 rounded-xl border border-black/25 bg-white/65 hover:bg-white px-4 py-2 text-xs font-black text-black transition-all hover:scale-105 active:scale-95 shadow-xs cursor-pointer"
        >
          <X className="h-4 w-4 text-black" />
          <span>Exit Simple Mode</span>
        </button>
      </div>

      {/* =========================================================================
          EIGHT RAPID EMERGENCY CONTROLS (HIGH CONTRAST & ACCESSIBILITY)
         ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-5">
        {/* 1. EMERGENCY SOS (112) */}
        <button
          type="button"
          onClick={() => {
            setEmergencySosOpen(true);
            announceAction("Emergency SOS activated.");
          }}
          className="group relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border border-red-600/70 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] hover:bg-white hover:border-red-600 hover:shadow-[0_8px_25px_rgba(220,38,38,0.25),inset_0_1px_2px_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all text-center cursor-pointer active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_1.5px_rgba(0,0,0,0.1)] text-black select-none"
          aria-label="Trigger Emergency SOS modal for immediate dispatch"
        >
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-red-600 text-white shadow-md shadow-red-600/40 mb-2 group-hover:scale-110 transition-transform border border-red-700">
            <Siren className="h-6 w-6 sm:h-7 sm:w-7 text-white stroke-[2.4] animate-pulse" />
          </span>
          <span className="text-sm sm:text-base font-black text-black uppercase tracking-tight">
            EMERGENCY SOS
          </span>
          <span className="text-[11px] text-red-700 font-black mt-0.5">
            Dial 112 / 108 / 100
          </span>
        </button>

        {/* 2. HOSPITALS (NEAREST MEDICAL) */}
        <button
          type="button"
          onClick={() => {
            navigate("/infrastructure");
            announceAction("Nearest hospital search activated.");
          }}
          className="group relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border border-black/25 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] hover:bg-white hover:border-black/50 hover:shadow-[0_8px_25px_rgba(0,0,0,0.15),inset_0_1px_2px_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all text-center cursor-pointer active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_1.5px_rgba(0,0,0,0.1)] text-black select-none"
          aria-label="View Nearest Hospitals and Medical Centers"
        >
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-white/80 border border-black/20 text-black shadow-xs mb-2 group-hover:scale-110 transition-transform">
            <Building2 className="h-6 w-6 sm:h-7 sm:w-7 text-black stroke-[2.3]" />
          </span>
          <span className="text-sm sm:text-base font-black text-black uppercase tracking-tight">
            HOSPITALS
          </span>
          <span className="text-[11px] text-black/75 font-bold mt-0.5">
            Trauma & Ambulance 108
          </span>
        </button>

        {/* 3. POLICE (LAW ENFORCEMENT) */}
        <button
          type="button"
          onClick={() => {
            navigate("/infrastructure");
            announceAction("Nearest police station search activated.");
          }}
          className="group relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border border-black/25 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] hover:bg-white hover:border-black/50 hover:shadow-[0_8px_25px_rgba(0,0,0,0.15),inset_0_1px_2px_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all text-center cursor-pointer active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_1.5px_rgba(0,0,0,0.1)] text-black select-none"
          aria-label="View Nearest Police Stations"
        >
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-white/80 border border-black/20 text-black shadow-xs mb-2 group-hover:scale-110 transition-transform">
            <Shield className="h-6 w-6 sm:h-7 sm:w-7 text-black stroke-[2.3]" />
          </span>
          <span className="text-sm sm:text-base font-black text-black uppercase tracking-tight">
            POLICE STATIONS
          </span>
          <span className="text-[11px] text-black/75 font-bold mt-0.5">
            Rapid Response • 100
          </span>
        </button>

        {/* 4. WEATHER TELEMETRY */}
        <button
          type="button"
          onClick={() => {
            navigate("/weather");
            announceAction("Current weather requested.");
          }}
          className="group relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border border-black/25 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] hover:bg-white hover:border-black/50 hover:shadow-[0_8px_25px_rgba(0,0,0,0.15),inset_0_1px_2px_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all text-center cursor-pointer active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_1.5px_rgba(0,0,0,0.1)] text-black select-none"
          aria-label="Check Weather Forecast and Radar"
        >
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-white/80 border border-black/20 text-black shadow-xs mb-2 group-hover:scale-110 transition-transform">
            <CloudRain className="h-6 w-6 sm:h-7 sm:w-7 text-black stroke-[2.3]" />
          </span>
          <span className="text-sm sm:text-base font-black text-black uppercase tracking-tight">
            LIVE WEATHER
          </span>
          <span className="text-[11px] text-black/75 font-bold mt-0.5">
            Atmospheric & Rainfall Radar
          </span>
        </button>

        {/* 5. ACTIVE DISASTER ALERTS */}
        <button
          type="button"
          onClick={() => {
            navigate("/alerts");
            announceAction("Alerts opened.");
          }}
          className="group relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border border-black/25 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] hover:bg-white hover:border-black/50 hover:shadow-[0_8px_25px_rgba(0,0,0,0.15),inset_0_1px_2px_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all text-center cursor-pointer active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_1.5px_rgba(0,0,0,0.1)] text-black select-none"
          aria-label="View Active Disaster Alerts and Warnings"
        >
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-white/80 border border-black/20 text-black shadow-xs mb-2 group-hover:scale-110 transition-transform">
            <Bell className="h-6 w-6 sm:h-7 sm:w-7 text-black stroke-[2.3]" />
          </span>
          <span className="text-sm sm:text-base font-black text-black uppercase tracking-tight">
            ACTIVE ALERTS
          </span>
          <span className="text-[11px] text-black/75 font-bold mt-0.5">
            National Warning Grid
          </span>
        </button>

        {/* 6. LIVE MAP */}
        <button
          type="button"
          onClick={() => {
            navigate("/live-map");
            announceAction("Live Map opened.");
          }}
          className="group relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border border-black/25 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] hover:bg-white hover:border-black/50 hover:shadow-[0_8px_25px_rgba(0,0,0,0.15),inset_0_1px_2px_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all text-center cursor-pointer active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_1.5px_rgba(0,0,0,0.1)] text-black select-none"
          aria-label="Open Interactive Live Disaster Map"
        >
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-white/80 border border-black/20 text-black shadow-xs mb-2 group-hover:scale-110 transition-transform">
            <Map className="h-6 w-6 sm:h-7 sm:w-7 text-black stroke-[2.3]" />
          </span>
          <span className="text-sm sm:text-base font-black text-black uppercase tracking-tight">
            LIVE MAP
          </span>
          <span className="text-[11px] text-black/75 font-bold mt-0.5">
            Interactive Hazard Tracker
          </span>
        </button>

        {/* 7. HELP DESK */}
        <button
          type="button"
          onClick={() => {
            setHelpGuideOpen(true);
            announceAction("Help section opened.");
          }}
          className="group relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border border-black/25 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] hover:bg-white hover:border-black/50 hover:shadow-[0_8px_25px_rgba(0,0,0,0.15),inset_0_1px_2px_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all text-center cursor-pointer active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_1.5px_rgba(0,0,0,0.1)] text-black select-none"
          aria-label="Open Help Desk and User Guide"
        >
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-white/80 border border-black/20 text-black shadow-xs mb-2 group-hover:scale-110 transition-transform">
            <HelpCircle className="h-6 w-6 sm:h-7 sm:w-7 text-black stroke-[2.3]" />
          </span>
          <span className="text-sm sm:text-base font-black text-black uppercase tracking-tight">
            HELP DESK
          </span>
          <span className="text-[11px] text-black/75 font-bold mt-0.5">
            Onboarding & Emergency FAQ
          </span>
        </button>

        {/* 8. DISASTER SURVIVAL GUIDE */}
        <button
          type="button"
          onClick={() => {
            navigate("/survival-guide");
            announceAction("Disaster Survival Guide opened.");
          }}
          className="group relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border border-black/25 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] hover:bg-white hover:border-black/50 hover:shadow-[0_8px_25px_rgba(0,0,0,0.15),inset_0_1px_2px_rgba(255,255,255,1)] hover:-translate-y-0.5 transition-all text-center cursor-pointer active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.08),inset_0_1px_1.5px_rgba(255,255,255,0.9),inset_0_-1px_1.5px_rgba(0,0,0,0.1)] text-black select-none"
          aria-label="Open Disaster Survival & Emergency Action Guide"
        >
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-white/80 border border-black/20 text-black shadow-xs mb-2 group-hover:scale-110 transition-transform">
            <BookOpen className="h-6 w-6 sm:h-7 sm:w-7 text-black stroke-[2.3]" />
          </span>
          <span className="text-sm sm:text-base font-black text-black uppercase tracking-tight">
            SURVIVAL GUIDE
          </span>
          <span className="text-[11px] text-black/75 font-bold mt-0.5">
            Life Safety Protocols (NDMA)
          </span>
        </button>
      </div>
    </section>
  );
}

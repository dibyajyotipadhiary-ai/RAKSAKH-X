import * as React from "react";
import { Shield, Radio, Compass } from "lucide-react";
import { LiveAnalogWatch } from "./LiveAnalogWatch";
import { GlobalMonitorGlobe } from "./GlobalMonitorGlobe";
import { useLanguageStore } from "@/stores/languageStore";
import type { DashboardAlert } from "@/data/mockDashboardData";

interface DashboardHeroSectionProps {
  alerts?: DashboardAlert[];
  onSelectAlert?: (alert: DashboardAlert) => void;
}

export function DashboardHeroSection({ alerts: _alerts = [], onSelectAlert: _onSelectAlert }: DashboardHeroSectionProps) {
  const { t } = useLanguageStore();

  return (
    <section
      aria-label="RAKSHAK-X Central Command Center"
      className="luxury-lightning-panel relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 sm:p-6 shadow-[0_20px_50px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] select-none text-black"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      {/* Main 3-Column Responsive Command Layout: [ CLOCK ] [ RAKSHAK-X ] [ GLOBAL MONITOR ] */}
      <div className="relative z-10 grid grid-cols-1 items-center gap-4 sm:gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Functional Live Analog Watch (3 cols) */}
        <div className="flex justify-center lg:col-span-3 lg:justify-start order-3 lg:order-1">
          <LiveAnalogWatch size={175} className="w-full max-w-[240px]" />
        </div>

        {/* CENTER COLUMN: Hero Branding, Tagline & "WE ARE WITH YOU" (6 cols) */}
        <div className="flex flex-col items-center text-center lg:col-span-6 px-1 order-1 lg:order-2">
          {/* Official Emblem & National Operations Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-black/25 bg-black/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-black shadow-inner">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-700 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-800" />
            </span>
            <span className="tracking-[0.16em] text-[11px] font-black text-black">
              {t.nationalCenter || "NATIONAL EMERGENCY OPERATIONS CENTRE"}
            </span>
          </div>

          {/* RAKSHAK-X Brand Title (PALATINO LINOTYPE BLACK) */}
          <div className="relative mt-2.5 mb-1 flex items-center justify-center">
            <h1 className="relative text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-wider text-black drop-shadow-[0_1px_2px_rgba(255,255,255,0.4)]">
              RAKSHAK-X
            </h1>
          </div>

          {/* Premium Multilingual Tagline with Clean Delimiters */}
          <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-xs font-black uppercase tracking-[0.18em] sm:text-xs text-black">
            <span className="text-black">{t.detectEarly}</span>
            <span className="inline-block h-1 w-1 rounded-full bg-black/70 mx-1" aria-hidden="true" />
            <span className="text-black">{t.decideSmart}</span>
            <span className="inline-block h-1 w-1 rounded-full bg-black/70 mx-1" aria-hidden="true" />
            <span className="text-black">{t.staySafe}</span>
          </div>

          {/* Prominent "WE ARE WITH YOU" Banner with Rich Whisky Sour Golden Glass Plate */}
          <div className="relative my-3 flex items-center justify-center">
            <div className="relative rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 px-6 py-2.5 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.15)] backdrop-blur-md transition-all duration-300">
              <span className="relative z-10 text-base sm:text-lg md:text-xl font-black uppercase tracking-[0.2em] text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.5)]">
                {t.weAreWithYou}
              </span>
            </div>
          </div>

          {/* Status Badges Row — Solid Gold Metallic Plates with Black Typography */}
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 px-3 py-1.5 text-[11px] font-black text-black shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md">
              <Shield className="h-3.5 w-3.5 text-black stroke-[2.5]" />
              <span className="text-black">{t.ndmaIntegrated}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 px-3 py-1.5 text-[11px] font-black text-black shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md">
              <Radio className="h-3.5 w-3.5 text-black stroke-[2.5]" />
              <span className="text-black">{t.realTimeIngestion}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 px-3 py-1.5 text-[11px] font-black text-black shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_4px_10px_rgba(80,40,15,0.12)] backdrop-blur-md">
              <Compass className="h-3.5 w-3.5 text-black stroke-[2.5]" />
              <span className="text-black">{t.indiaFirstPriority}</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Real 3D Global Monitor Earth Globe (3 cols) */}
        <div className="flex justify-center lg:col-span-3 lg:justify-end order-2 lg:order-3">
          <GlobalMonitorGlobe size={175} className="w-full max-w-[240px]" />
        </div>
      </div>
    </section>
  );
}

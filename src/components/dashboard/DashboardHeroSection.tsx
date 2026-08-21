import * as React from "react";
import { Shield, Radio, Compass, Sparkles, Activity } from "lucide-react";
import { LiveAnalogWatch } from "./LiveAnalogWatch";
import { RotatingEarthGlobe } from "./RotatingEarthGlobe";
import { useLanguageStore } from "@/stores/languageStore";
import type { DashboardAlert } from "@/data/mockDashboardData";

interface DashboardHeroSectionProps {
  alerts?: DashboardAlert[];
  onSelectAlert?: (alert: DashboardAlert) => void;
}

export function DashboardHeroSection({ alerts = [], onSelectAlert }: DashboardHeroSectionProps) {
  const { t } = useLanguageStore();

  return (
    <section
      aria-label="RAKSHAK-X Central Command Center"
      className="relative overflow-hidden rounded-[2.25rem] border border-[#85431E]/40 bg-gradient-to-b from-[#E8B478]/95 via-[#D39858]/98 to-[#BA7B3C]/98 p-5 sm:p-7 shadow-[0_24px_64px_rgba(133,67,30,0.35)] backdrop-blur-3xl"
    >
      {/* Dynamic Atmospheric Lighting / Gradient Ambient Beams (Whiskey Sour & Champagne) */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-3/4 rounded-full bg-gradient-to-r from-[#FFE2BE]/40 via-[#F7D2A4]/40 to-[#FFE2BE]/40 blur-3xl animate-pulse" style={{ animationDuration: "6s" }} />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#85431E]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-[#FFE2BE]/30 blur-3xl" />

      {/* Futuristic Radar Grid Scan Line Effect */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "linear-gradient(rgba(52, 21, 15, 0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(52, 21, 15, 0.12) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div
          className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-[#85431E]/20 to-transparent animate-pulse"
          style={{
            animation: "scanLine 8s ease-in-out infinite",
          }}
        />
      </div>

      {/* Main 3-Column Responsive Command Layout */}
      <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Functional Live Analog Watch (3 cols) */}
        <div className="flex justify-center lg:col-span-3 lg:justify-start">
          <LiveAnalogWatch size={175} className="w-full max-w-[240px]" />
        </div>

        {/* CENTER COLUMN: Hero Branding, Tagline & "WE ARE WITH YOU" (6 cols) */}
        <div className="flex flex-col items-center text-center lg:col-span-6 px-2">
          {/* Official Emblem & National Operations Pill — Gold Plated */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#85431E]/60 bg-gradient-to-r from-[#F7DDBE] via-[#E2B887] to-[#CA9052] px-4 py-1.5 text-xs font-black uppercase tracking-widest text-[#111111] shadow-[0_2px_10px_rgba(133,67,30,0.3),inset_0_1px_1px_rgba(255,255,255,0.6)] backdrop-blur-md transition-all duration-300 hover:border-[#85431E]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#14532D] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#14532D] shadow-[0_0_8px_#14532D]" />
            </span>
            <span className="tracking-[0.15em]">{t.nationalCenter || "NATIONAL EMERGENCY OPERATIONS CENTRE"}</span>
          </div>

          {/* RAKSHAK-X Brand Title (RAKSHAK: PURE WHITE, X: PROPER BLACK) */}
          <div className="relative mt-4 flex items-center justify-center">
            {/* Ambient Title Glow Backing */}
            <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-[#85431E]/30 via-[#D39858]/30 to-[#85431E]/30 blur-2xl opacity-80 animate-pulse" style={{ animationDuration: "4s" }} />
            
            <h1 className="rakshak-brand-title relative font-sans text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-wider sm:tracking-[0.2em] drop-shadow-[0_10px_25px_rgba(52,21,15,0.7)] select-none keep-white">
              <span className="text-white font-extrabold drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">RAKSHAK-</span>
              <span className="brand-x text-black text-[#000000] font-black drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">X</span>
            </h1>
          </div>

          {/* Premium Multilingual Tagline with Clean Delimiters */}
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-xs font-black uppercase tracking-[0.2em] sm:text-sm text-black">
            <span className="text-black transition-colors">{t.detectEarly}</span>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-black shadow-[0_0_6px_rgba(0,0,0,0.5)] mx-1" aria-hidden="true" />
            <span className="text-black transition-colors">{t.decideSmart}</span>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-black shadow-[0_0_6px_rgba(0,0,0,0.5)] mx-1" aria-hidden="true" />
            <span className="text-black transition-colors">{t.staySafe}</span>
          </div>

          {/* Prominent "WE ARE WITH YOU" Banner with Solid Black Typography & Full Gold Plated Finish */}
          <div className="relative my-4 flex items-center justify-center">
            {/* Breathing warm gold glow backdrop */}
            <div className="absolute inset-0 rounded-2xl bg-[#D39858]/30 blur-xl animate-pulse" style={{ animationDuration: "3s" }} />
            
            <div className="we-are-with-you-gold-pill relative rounded-2xl px-7 py-3 shadow-lg backdrop-blur-2xl transition-all duration-300 hover:scale-[1.02]">
              {/* Lightning Slide Streak on Hover */}
              <div className="lightning-streak" />

              <span className="relative z-10 font-sans text-lg sm:text-xl md:text-2xl font-black uppercase tracking-[0.2em] text-black text-[#000000] drop-shadow-[0_1px_2px_rgba(255,255,255,0.4)]">
                {t.weAreWithYou}
              </span>
            </div>
          </div>

          {/* Status Badges Row — Gold Plated with Dark/Black Typography */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-xl border border-[#85431E]/60 bg-gradient-to-r from-[#F7DDBE] via-[#E2B887] to-[#CA9052] px-3.5 py-1.5 text-[11px] font-black text-[#111111] shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_2px_8px_rgba(80,40,10,0.2)] backdrop-blur-md transition-all duration-200 hover:scale-[1.02]">
              <Shield className="h-3.5 w-3.5 text-[#34150F]" />
              <span className="text-[#111111] font-black">{t.ndmaIntegrated}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-[#85431E]/60 bg-gradient-to-r from-[#F7DDBE] via-[#E2B887] to-[#CA9052] px-3.5 py-1.5 text-[11px] font-black text-[#111111] shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_2px_8px_rgba(80,40,10,0.2)] backdrop-blur-md transition-all duration-200 hover:scale-[1.02]">
              <Radio className="h-3.5 w-3.5 text-[#34150F] animate-pulse" />
              <span className="text-[#111111] font-black">{t.realTimeIngestion}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-[#85431E]/60 bg-gradient-to-r from-[#F7DDBE] via-[#E2B887] to-[#CA9052] px-3.5 py-1.5 text-[11px] font-black text-[#111111] shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_2px_8px_rgba(80,40,10,0.2)] backdrop-blur-md transition-all duration-200 hover:scale-[1.02]">
              <Compass className="h-3.5 w-3.5 text-[#34150F]" />
              <span className="text-[#111111] font-black">{t.indiaFirstPriority}</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive 3D Earth Globe (3 cols) */}
        <div className="flex justify-center lg:col-span-3 lg:justify-end">
          <RotatingEarthGlobe
            alerts={alerts}
            size={190}
            className="w-full max-w-[240px]"
            onSelectAlert={onSelectAlert}
          />
        </div>
      </div>
    </section>
  );
}

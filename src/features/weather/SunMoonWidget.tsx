import * as React from "react";
import { Sunrise, Sunset, Moon, Sparkles, Sun } from "lucide-react";
import type { AstronomyData } from "@/services/weatherService";

interface SunMoonWidgetProps {
  astronomy: AstronomyData;
  className?: string;
}

export function SunMoonWidget({ astronomy, className = "" }: SunMoonWidgetProps) {
  const {
    sunrise = "05:45 AM",
    sunset = "06:45 PM",
    moonrise = "07:15 PM",
    moonset = "06:10 AM",
    moonPhase = "Waxing Crescent",
    moonIlluminationPct = 42,
    sunProgressPct = 50,
  } = astronomy || {};

  // Arc calculation for Sun Tracker: semicircle from (20, 90) to (180, 90)
  const angleRad = Math.PI - (sunProgressPct / 100) * Math.PI;
  const sunX = 100 + 80 * Math.cos(angleRad);
  const sunY = 90 - 80 * Math.sin(angleRad);

  return (
    <div
      className={`relative overflow-hidden rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-5 sm:p-6 shadow-[0_20px_48px_rgba(133,67,30,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)] backdrop-blur-3xl transition-all duration-300 ${className}`}
    >
      {/* Specular Bevel Highlight */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#85431E]/30 pb-3">
        <div className="flex items-center gap-2">
          <Sun className="h-4 w-4 text-[#85431E]" />
          <h4 className="text-sm sm:text-base font-black text-[#111111] tracking-tight">
            Solar & Lunar Ephemeris
          </h4>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#85431E]/50 bg-gradient-to-r from-[#F7DDBE]/60 to-[#E2B887]/60 px-2.5 py-0.5 text-[10px] font-black text-[#34150F] shadow-xs">
          <Sparkles className="h-3 w-3 text-[#85431E]" />
          {moonPhase} ({moonIlluminationPct}%)
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {/* 1. Animated Sun Solar Progress Arc */}
        <div className="flex flex-col items-center">
          <div className="relative w-full max-w-[240px] h-[105px]">
            <svg viewBox="0 0 200 100" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="dashboardSunArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#85431E" stopOpacity="0.5" />
                  <stop offset="50%" stopColor="#451A03" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#85431E" stopOpacity="0.5" />
                </linearGradient>
              </defs>

              {/* Baseline horizon line */}
              <line x1="10" y1="90" x2="190" y2="90" stroke="rgba(133,67,30,0.35)" strokeWidth="1" strokeDasharray="3 3" />

              {/* Semicircle Dotted Path */}
              <path
                d="M 20 90 A 80 80 0 0 1 180 90"
                fill="none"
                stroke="rgba(133,67,30,0.4)"
                strokeWidth="2"
                strokeDasharray="4 4"
              />

              {/* Active illuminated Arc Segment */}
              <path
                d="M 20 90 A 80 80 0 0 1 180 90"
                fill="none"
                stroke="url(#dashboardSunArcGrad)"
                strokeWidth="3.5"
                strokeDasharray="251"
                strokeDashoffset={251 - (251 * sunProgressPct) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />

              {/* Animated Sun Marker on Arc */}
              <g transform={`translate(${sunX}, ${sunY})`}>
                <circle r="9" fill="#85431E" opacity="0.3" className="animate-ping" />
                <circle r="6" fill="#451A03" className="drop-shadow-[0_2px_4px_rgba(69,26,3,0.5)]" />
                <circle r="2.5" fill="#FFFFFF" />
              </g>
            </svg>
          </div>

          <div className="flex w-full justify-between px-2 text-xs font-black text-[#34150F]">
            <span className="flex items-center gap-1 text-[#85431E]">
              <Sunrise className="h-3.5 w-3.5 stroke-[2.5]" />
              {sunrise}
            </span>
            <span className="text-[11px] font-black text-[#111111]">
              Day Progress ({sunProgressPct}%)
            </span>
            <span className="flex items-center gap-1 text-[#85431E]">
              <Sunset className="h-3.5 w-3.5 stroke-[2.5]" />
              {sunset}
            </span>
          </div>
        </div>

        {/* 2. Grid of 4 Sun/Moon Timings in Gold/Glass Pills */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {/* Sunrise */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-2.5 shadow-sm backdrop-blur-md">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFF4E5] to-[#E9BE8D] text-[#85431E] border border-[#85431E]/30 shadow-sm">
              <Sunrise className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-[#451A03]">Sunrise</p>
              <p className="text-xs sm:text-sm font-black text-[#111111]">{sunrise}</p>
            </div>
          </div>

          {/* Sunset */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-2.5 shadow-sm backdrop-blur-md">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFF4E5] to-[#E9BE8D] text-[#85431E] border border-[#85431E]/30 shadow-sm">
              <Sunset className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-[#451A03]">Sunset</p>
              <p className="text-xs sm:text-sm font-black text-[#111111]">{sunset}</p>
            </div>
          </div>

          {/* Moonrise */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-2.5 shadow-sm backdrop-blur-md">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFF4E5] to-[#E9BE8D] text-[#85431E] border border-[#85431E]/30 shadow-sm">
              <Moon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-[#451A03]">Moonrise</p>
              <p className="text-xs sm:text-sm font-black text-[#111111]">{moonrise}</p>
            </div>
          </div>

          {/* Moonset */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-2.5 shadow-sm backdrop-blur-md">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFF4E5] to-[#E9BE8D] text-[#85431E] border border-[#85431E]/30 shadow-sm">
              <Moon className="h-4 w-4 rotate-180" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-[#451A03]">Moonset</p>
              <p className="text-xs sm:text-sm font-black text-[#111111]">{moonset}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

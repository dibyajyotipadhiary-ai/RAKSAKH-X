import * as React from "react";

export function WeatherSkeletonLoader() {
  return (
    <div className="space-y-6 animate-pulse select-none">
      {/* Top Main Hero Card Skeleton */}
      <div className="relative overflow-hidden rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-6 sm:p-8 shadow-[0_24px_64px_rgba(133,67,30,0.35)]">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_2s_infinite]" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-5 w-5 rounded-full bg-[#85431E]/30" />
            <div className="h-5 w-44 rounded-lg bg-[#85431E]/30" />
          </div>
          <div className="h-6 w-28 rounded-full bg-[#14532D]/20 border border-[#14532D]/30" />
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <div className="h-20 w-36 rounded-2xl bg-[#111111]/20" />
          <div className="h-6 w-32 rounded-lg bg-[#111111]/20" />
          <div className="h-4 w-52 rounded-lg bg-[#34150F]/20 mt-2" />
        </div>

        <div className="mt-6 h-12 w-full rounded-2xl bg-[#1C0A07]/15 border border-[#85431E]/30" />

        <div className="mt-8 grid grid-cols-6 sm:grid-cols-8 gap-3 pt-5 border-t border-[#85431E]/30">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="h-3 w-10 rounded bg-[#34150F]/20" />
              <div className="h-7 w-7 rounded-full bg-[#85431E]/20" />
              <div className="h-4 w-8 rounded bg-[#111111]/25" />
              <div className="h-6 w-full rounded bg-[#85431E]/20" />
              <div className="h-3 w-8 rounded bg-[#0369A1]/30" />
            </div>
          ))}
        </div>
      </div>

      {/* Grid of 6 Metrics Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[#85431E]/50 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 space-y-2 shadow-md"
          >
            <div className="h-3 w-16 rounded bg-[#34150F]/25" />
            <div className="h-6 w-20 rounded bg-[#111111]/25" />
            <div className="h-2.5 w-14 rounded bg-[#451A03]/20" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 h-64 rounded-[2rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-5 shadow-lg" />
        <div className="lg:col-span-7 h-64 rounded-[2rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-5 shadow-lg" />
      </div>
    </div>
  );
}

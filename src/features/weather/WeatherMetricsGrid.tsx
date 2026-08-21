import * as React from "react";
import {
  Droplets,
  Wind,
  Sun,
  Gauge,
  Eye,
  CloudRain,
  Compass,
} from "lucide-react";
import type { NormalizedWeatherData } from "@/services/weatherService";

interface WeatherMetricsGridProps {
  weather: NormalizedWeatherData;
  className?: string;
}

export function WeatherMetricsGrid({ weather, className = "" }: WeatherMetricsGridProps) {
  const {
    humidityPct = 60,
    windKmph = 10,
    windDirection = "NE",
    uvIndex = 6,
    pressureHpa = 1010,
    visibilityKm = 10,
    rainfall24hMm = 0,
    tempC = 32,
  } = weather || {};

  // Dew point approximation: T - ((100 - RH) / 5)
  const dewPointC = Math.round((tempC - (100 - humidityPct) / 5) * 10) / 10;

  const getUvLevel = (uv: number) => {
    if (uv <= 2) return "Low";
    if (uv <= 5) return "Moderate";
    if (uv <= 7) return "High";
    if (uv <= 10) return "Very High";
    return "Extreme";
  };

  const uvText = getUvLevel(uvIndex);

  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 ${className}`}>
      {/* 1. Relative Humidity */}
      <div className="relative overflow-hidden rounded-2xl border border-[#85431E]/50 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3.5 shadow-[0_10px_24px_rgba(133,67,30,0.25),inset_0_1px_1.5px_rgba(255,255,255,0.6)] backdrop-blur-2xl transition-all duration-200 hover:scale-[1.02] hover:border-[#85431E]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#34150F]">Humidity</span>
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#1C0A07]/10 border border-[#85431E]/30 text-[#85431E] shadow-sm">
            <Droplets className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-black text-[#111111]">{humidityPct}%</div>
          <p className="text-[10px] font-bold text-[#451A03] mt-0.5">Dew Point: {dewPointC}°C</p>
        </div>
      </div>

      {/* 2. Wind Vector */}
      <div className="relative overflow-hidden rounded-2xl border border-[#85431E]/50 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3.5 shadow-[0_10px_24px_rgba(133,67,30,0.25),inset_0_1px_1.5px_rgba(255,255,255,0.6)] backdrop-blur-2xl transition-all duration-200 hover:scale-[1.02] hover:border-[#85431E]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#34150F]">Wind Vector</span>
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#1C0A07]/10 border border-[#85431E]/30 text-[#85431E] shadow-sm">
            <Wind className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-black text-[#111111]">
            {windKmph} <span className="text-xs font-bold text-[#34150F]">km/h</span>
          </div>
          <p className="text-[10px] font-bold text-[#451A03] mt-0.5 flex items-center gap-1">
            <Compass className="h-3 w-3 text-[#85431E]" />
            Direction: {windDirection}
          </p>
        </div>
      </div>

      {/* 3. UV Index */}
      <div className="relative overflow-hidden rounded-2xl border border-[#85431E]/50 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3.5 shadow-[0_10px_24px_rgba(133,67,30,0.25),inset_0_1px_1.5px_rgba(255,255,255,0.6)] backdrop-blur-2xl transition-all duration-200 hover:scale-[1.02] hover:border-[#85431E]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#34150F]">UV Index</span>
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#1C0A07]/10 border border-[#85431E]/30 text-[#85431E] shadow-sm">
            <Sun className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-black text-[#111111]">{uvIndex}</div>
          <p className="text-[10px] font-black text-[#85431E] mt-0.5 uppercase tracking-wider">{uvText}</p>
        </div>
      </div>

      {/* 4. Air Pressure */}
      <div className="relative overflow-hidden rounded-2xl border border-[#85431E]/50 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3.5 shadow-[0_10px_24px_rgba(133,67,30,0.25),inset_0_1px_1.5px_rgba(255,255,255,0.6)] backdrop-blur-2xl transition-all duration-200 hover:scale-[1.02] hover:border-[#85431E]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#34150F]">Air Pressure</span>
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#1C0A07]/10 border border-[#85431E]/30 text-[#85431E] shadow-sm">
            <Gauge className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-black text-[#111111]">
            {pressureHpa} <span className="text-xs font-bold text-[#34150F]">hPa</span>
          </div>
          <p className="text-[10px] font-bold text-[#451A03] mt-0.5">Atmospheric Sea Level</p>
        </div>
      </div>

      {/* 5. Visibility */}
      <div className="relative overflow-hidden rounded-2xl border border-[#85431E]/50 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3.5 shadow-[0_10px_24px_rgba(133,67,30,0.25),inset_0_1px_1.5px_rgba(255,255,255,0.6)] backdrop-blur-2xl transition-all duration-200 hover:scale-[1.02] hover:border-[#85431E]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#34150F]">Visibility</span>
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#1C0A07]/10 border border-[#85431E]/30 text-[#85431E] shadow-sm">
            <Eye className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-black text-[#111111]">
            {visibilityKm} <span className="text-xs font-bold text-[#34150F]">km</span>
          </div>
          <p className="text-[10px] font-bold text-[#451A03] mt-0.5">
            {visibilityKm >= 9 ? "Clear Horizon" : "Hazy Horizon"}
          </p>
        </div>
      </div>

      {/* 6. Precipitation 24h */}
      <div className="relative overflow-hidden rounded-2xl border border-[#85431E]/50 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3.5 shadow-[0_10px_24px_rgba(133,67,30,0.25),inset_0_1px_1.5px_rgba(255,255,255,0.6)] backdrop-blur-2xl transition-all duration-200 hover:scale-[1.02] hover:border-[#85431E]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#34150F]">Precipitation</span>
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#1C0A07]/10 border border-[#85431E]/30 text-[#85431E] shadow-sm">
            <CloudRain className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-black text-[#111111]">
            {rainfall24hMm} <span className="text-xs font-bold text-[#34150F]">mm</span>
          </div>
          <p className="text-[10px] font-bold text-[#451A03] mt-0.5">24h Radar Accumulated</p>
        </div>
      </div>
    </div>
  );
}

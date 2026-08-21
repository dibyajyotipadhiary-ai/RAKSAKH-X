import * as React from "react";
import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  CloudFog,
  CloudSnow,
  Wind,
  Droplets,
} from "lucide-react";

interface WeatherIconProps {
  condition: string;
  isDay?: boolean;
  className?: string;
  size?: number;
}

export function WeatherDynamicIcon({
  condition = "",
  isDay = true,
  className = "",
  size = 28,
}: WeatherIconProps) {
  const c = condition.toLowerCase();

  // 1. Thunderstorm / Lightning
  if (c.includes("thunder") || c.includes("lightning") || c.includes("storm")) {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <CloudLightning
          size={size}
          className="text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)] animate-pulse"
        />
      </div>
    );
  }

  // 2. Heavy Rain / Rain / Showers
  if (c.includes("rain") || c.includes("shower")) {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <CloudRain
          size={size}
          className="text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]"
        />
      </div>
    );
  }

  // 3. Drizzle
  if (c.includes("drizzle")) {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <CloudDrizzle
          size={size}
          className="text-cyan-300 drop-shadow-[0_0_6px_rgba(103,232,249,0.4)]"
        />
      </div>
    );
  }

  // 4. Snow / Ice
  if (c.includes("snow") || c.includes("ice") || c.includes("blizzard")) {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <CloudSnow
          size={size}
          className="text-indigo-200 drop-shadow-[0_0_8px_rgba(199,210,254,0.6)]"
        />
      </div>
    );
  }

  // 5. Fog / Haze / Mist
  if (c.includes("fog") || c.includes("haze") || c.includes("mist") || c.includes("smoke")) {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <CloudFog
          size={size}
          className="text-amber-200/90 drop-shadow-[0_0_6px_rgba(253,230,138,0.4)]"
        />
      </div>
    );
  }

  // 6. Overcast / Cloudy
  if (c === "cloudy" || c.includes("overcast")) {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <Cloud
          size={size}
          className="text-slate-300 drop-shadow-[0_0_6px_rgba(203,213,225,0.4)]"
        />
      </div>
    );
  }

  // 7. Partly Cloudy
  if (c.includes("partly") || c.includes("mainly")) {
    if (isDay) {
      return (
        <div className={`relative inline-flex items-center justify-center ${className}`}>
          <CloudSun
            size={size}
            className="text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]"
          />
        </div>
      );
    }
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <CloudMoon
          size={size}
          className="text-sky-300 drop-shadow-[0_0_8px_rgba(125,211,252,0.5)]"
        />
      </div>
    );
  }

  // 8. Clear / Sunny
  if (isDay) {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <Sun
          size={size}
          className="text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)] animate-[spin_24s_linear_infinite]"
        />
      </div>
    );
  }

  // 9. Clear Night / Moon
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <Moon
        size={size}
        className="text-amber-200 drop-shadow-[0_0_10px_rgba(254,240,138,0.7)]"
      />
    </div>
  );
}

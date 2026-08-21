import * as React from "react";

interface WeatherAtmosphereVisualProps {
  condition: string;
  isDay: boolean;
  className?: string;
}

export function WeatherAtmosphereVisual({
  condition,
  isDay,
  className = "",
}: WeatherAtmosphereVisualProps) {
  const condLower = (condition || "").toLowerCase();

  const isThunder = condLower.includes("thunder") || condLower.includes("lightning");
  const isRain = condLower.includes("rain") || condLower.includes("drizzle") || condLower.includes("shower");
  const isCloudy = condLower.includes("cloud") || condLower.includes("overcast");
  const isHaze = condLower.includes("haze") || condLower.includes("fog") || condLower.includes("mist");
  const isSnow = condLower.includes("snow") || condLower.includes("ice") || condLower.includes("blizzard");
  const isClear = !isThunder && !isRain && !isCloudy && !isHaze && !isSnow;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem] select-none ${className}`}
    >
      {/* 1. Base Ambient Lighting Gradient */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          background: isDay
            ? isThunder
              ? "radial-gradient(ellipse at 80% 20%, rgba(40,25,20,0.7) 0%, rgba(20,10,8,0.9) 100%)"
              : isRain
              ? "radial-gradient(ellipse at 80% 20%, rgba(60,40,25,0.4) 0%, rgba(25,12,8,0.8) 100%)"
              : isHaze
              ? "radial-gradient(ellipse at 80% 20%, rgba(212,175,55,0.18) 0%, rgba(45,20,12,0.85) 100%)"
              : "radial-gradient(ellipse at 85% 15%, rgba(255,185,85,0.22) 0%, rgba(35,15,10,0.85) 100%)"
            : "radial-gradient(ellipse at 85% 15%, rgba(120,160,255,0.15) 0%, rgba(10,5,15,0.92) 100%)",
        }}
      />

      {/* 2. Sunny Sun Ray Beams & Flare */}
      {isClear && isDay && (
        <div className="absolute -top-10 right-4 h-56 w-56 rounded-full bg-gradient-to-br from-amber-300/25 via-amber-500/10 to-transparent blur-3xl animate-pulse" style={{ animationDuration: "5s" }}>
          <div className="absolute inset-4 rounded-full bg-amber-400/20 blur-xl" />
        </div>
      )}

      {/* 3. Clear Night Twinkling Stars */}
      {isClear && !isDay && (
        <div className="absolute inset-0 opacity-70">
          <div className="absolute top-6 right-20 h-1 w-1 rounded-full bg-white animate-ping" style={{ animationDuration: "3s" }} />
          <div className="absolute top-12 right-40 h-1.5 w-1.5 rounded-full bg-sky-200 animate-pulse" style={{ animationDuration: "2s" }} />
          <div className="absolute top-20 right-14 h-1 w-1 rounded-full bg-amber-100 animate-ping" style={{ animationDuration: "4s" }} />
          <div className="absolute top-10 right-60 h-1 w-1 rounded-full bg-white opacity-80 animate-pulse" style={{ animationDuration: "2.5s" }} />
          <div className="absolute -top-8 right-8 h-32 w-32 rounded-full bg-sky-400/15 blur-2xl" />
        </div>
      )}

      {/* 4. Drifting Soft Clouds */}
      {(isCloudy || isThunder || isRain) && (
        <div className="absolute inset-x-0 top-0 h-44 overflow-hidden opacity-30">
          <div
            className="absolute -left-20 top-2 h-28 w-80 rounded-full bg-gradient-to-r from-white/15 via-white/25 to-white/5 blur-2xl"
            style={{ animation: "cloudDrift 28s ease-in-out infinite alternate" }}
          />
          <div
            className="absolute right-0 top-6 h-32 w-96 rounded-full bg-gradient-to-l from-white/20 via-white/10 to-transparent blur-3xl"
            style={{ animation: "cloudDrift 34s ease-in-out infinite alternate-reverse" }}
          />
        </div>
      )}

      {/* 5. Falling Gentle Rain Streaks */}
      {isRain && (
        <div className="absolute inset-0 opacity-40 overflow-hidden pointer-events-none">
          <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="rainGrad" x1="0%" y1="0%" x2="30%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
                <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.9" />
              </linearGradient>
            </defs>
            {/* Staggered animated rain lines */}
            <line x1="20%" y1="-10%" x2="25%" y2="40%" stroke="url(#rainGrad)" strokeWidth="1.5" strokeDasharray="10, 30" style={{ animation: "rainFall 0.85s linear infinite" }} />
            <line x1="40%" y1="-10%" x2="45%" y2="50%" stroke="url(#rainGrad)" strokeWidth="1.5" strokeDasharray="14, 25" style={{ animation: "rainFall 0.95s linear infinite", animationDelay: "0.2s" }} />
            <line x1="60%" y1="-10%" x2="65%" y2="45%" stroke="url(#rainGrad)" strokeWidth="1.5" strokeDasharray="12, 35" style={{ animation: "rainFall 0.75s linear infinite", animationDelay: "0.4s" }} />
            <line x1="80%" y1="-10%" x2="85%" y2="60%" stroke="url(#rainGrad)" strokeWidth="1.5" strokeDasharray="15, 30" style={{ animation: "rainFall 0.9s linear infinite", animationDelay: "0.1s" }} />
          </svg>
        </div>
      )}

      {/* 6. Thunderstorm Lightning Flash */}
      {isThunder && (
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute inset-0 bg-sky-200/10 mix-blend-screen opacity-0"
            style={{ animation: "lightningFlash 6s ease-in-out infinite" }}
          />
          <div className="absolute top-0 right-1/4 h-36 w-60 rounded-full bg-amber-400/15 blur-3xl" />
        </div>
      )}

      {/* 7. Haze / Atmospheric Mist Drifting */}
      {isHaze && (
        <div className="absolute inset-0 opacity-45 pointer-events-none">
          <div
            className="absolute inset-x-0 bottom-10 h-28 bg-gradient-to-t from-amber-500/15 via-amber-200/10 to-transparent blur-xl"
            style={{ animation: "mistFloat 14s ease-in-out infinite alternate" }}
          />
          <div
            className="absolute inset-x-0 top-12 h-20 bg-gradient-to-b from-amber-400/10 to-transparent blur-lg"
            style={{ animation: "mistFloat 18s ease-in-out infinite alternate-reverse" }}
          />
        </div>
      )}

      {/* Keyframe Styles */}
      <style>{`
        @keyframes cloudDrift {
          0% { transform: translateX(-15px) scale(0.98); }
          100% { transform: translateX(25px) scale(1.02); }
        }
        @keyframes rainFall {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -100; }
        }
        @keyframes lightningFlash {
          0%, 92%, 96%, 100% { opacity: 0; }
          93% { opacity: 0.8; }
          94% { opacity: 0.2; }
          95% { opacity: 0.95; }
        }
        @keyframes mistFloat {
          0% { transform: translateX(-20px) translateY(0); opacity: 0.3; }
          50% { opacity: 0.6; }
          100% { transform: translateX(20px) translateY(-8px); opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}

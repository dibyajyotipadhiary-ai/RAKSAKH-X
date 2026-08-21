import * as React from "react";
import { Droplet, ChevronRight, ChevronLeft } from "lucide-react";
import { WeatherDynamicIcon } from "./WeatherIcons";
import type { HourlyForecastItem } from "@/services/weatherService";

interface HourlyTemperatureCurveProps {
  hourly: HourlyForecastItem[];
  onOpen48HourForecast?: () => void;
  className?: string;
}

export function HourlyTemperatureCurve({
  hourly = [],
  onOpen48HourForecast,
  className = "",
}: HourlyTemperatureCurveProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(true);

  // Take the first 24 hours for the main hero card scroll
  const displayHours = React.useMemo(() => {
    return hourly.slice(0, 24);
  }, [hourly]);

  const ITEM_WIDTH = 76; // px per hour column
  const GRAPH_HEIGHT = 60; // px height of temperature graph strip
  const PADDING_Y = 14; // px padding top/bottom inside graph

  // Calculate coordinates for temperature curve
  const { points, splinePath, areaPath, minTemp, maxTemp } = React.useMemo(() => {
    if (!displayHours.length) {
      return { points: [], splinePath: "", areaPath: "", minTemp: 0, maxTemp: 0 };
    }

    const temps = displayHours.map((h) => h.tempC);
    const minT = Math.min(...temps);
    const maxT = Math.max(...temps);
    const tempRange = Math.max(1, maxT - minT);

    const pts = displayHours.map((h, i) => {
      const x = i * ITEM_WIDTH + ITEM_WIDTH / 2;
      const normalizedT = (h.tempC - minT) / tempRange; // 0 to 1
      const y = GRAPH_HEIGHT - PADDING_Y - normalizedT * (GRAPH_HEIGHT - PADDING_Y * 2);
      return { x, y, temp: h.tempC, hour: h };
    });

    if (pts.length === 1) {
      return {
        points: pts,
        splinePath: `M 0 ${pts[0].y} L ${ITEM_WIDTH} ${pts[0].y}`,
        areaPath: "",
        minTemp: minT,
        maxTemp: maxT,
      };
    }

    // Smooth Catmull-Rom spline
    let path = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = i > 0 ? pts[i - 1] : pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = i !== pts.length - 2 ? pts[i + 2] : p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }

    const firstX = pts[0].x;
    const lastX = pts[pts.length - 1].x;
    const area = `${path} L ${lastX} ${GRAPH_HEIGHT} L ${firstX} ${GRAPH_HEIGHT} Z`;

    return {
      points: pts,
      splinePath: path,
      areaPath: area,
      minTemp: minT,
      maxTemp: maxT,
    };
  }, [displayHours]);

  const totalWidth = displayHours.length * ITEM_WIDTH;

  const checkScroll = React.useCallback(() => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  }, []);

  React.useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  const scrollBy = (offset: number) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  if (!displayHours.length) return null;

  return (
    <div className={`relative w-full ${className}`}>
      {/* Scroll Left Arrow Button */}
      {canScrollLeft && (
        <button
          onClick={() => scrollBy(-240)}
          aria-label="Scroll hourly forecast left"
          className="absolute -left-2 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#85431E] bg-[#1C0A07] text-[#F7DDBE] shadow-lg backdrop-blur-md transition-all hover:scale-105"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}

      {/* Scroll Right Arrow Button */}
      {canScrollRight && (
        <button
          onClick={() => scrollBy(240)}
          aria-label="Scroll hourly forecast right"
          className="absolute -right-2 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#85431E] bg-[#1C0A07] text-[#F7DDBE] shadow-lg backdrop-blur-md transition-all hover:scale-105"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}

      {/* Horizontal Scroll Area */}
      <div
        ref={scrollContainerRef}
        className="w-full overflow-x-auto overflow-y-hidden scrollbar-none scroll-smooth pb-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        <div style={{ width: `${totalWidth}px` }} className="relative select-none">
          {/* 1. TOP ROW: Time Headers in Bold Black/Dark Chocolate */}
          <div className="grid" style={{ gridTemplateColumns: `repeat(${displayHours.length}, ${ITEM_WIDTH}px)` }}>
            {displayHours.map((h, idx) => (
              <div key={`time-${idx}`} className="text-center">
                <span className="text-[11px] sm:text-xs font-black text-[#34150F] tracking-wide">
                  {idx === 0 ? "Now" : h.time.toLowerCase()}
                </span>
              </div>
            ))}
          </div>

          {/* 2. SECOND ROW: Dynamic Weather Icons */}
          <div className="grid my-2" style={{ gridTemplateColumns: `repeat(${displayHours.length}, ${ITEM_WIDTH}px)` }}>
            {displayHours.map((h, idx) => (
              <div key={`icon-${idx}`} className="flex justify-center items-center h-8">
                <WeatherDynamicIcon condition={h.condition} isDay={h.isDay} size={26} />
              </div>
            ))}
          </div>

          {/* 3. THIRD ROW: Temperature Labels in Bold Black */}
          <div className="grid mb-1" style={{ gridTemplateColumns: `repeat(${displayHours.length}, ${ITEM_WIDTH}px)` }}>
            {displayHours.map((h, idx) => (
              <div key={`temp-${idx}`} className="text-center">
                <span className="text-sm sm:text-base font-black text-[#111111] tracking-tight drop-shadow-[0_1px_1px_rgba(255,255,255,0.6)]">
                  {h.tempC}°
                </span>
              </div>
            ))}
          </div>

          {/* 4. FOURTH ROW: Deep Bronze/Gold Spline Curve */}
          <div className="relative h-[60px] w-full">
            <svg
              width={totalWidth}
              height={GRAPH_HEIGHT}
              className="overflow-visible"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="dashboardGoldSplineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#85431E" />
                  <stop offset="50%" stopColor="#451A03" />
                  <stop offset="100%" stopColor="#85431E" />
                </linearGradient>
                <linearGradient id="dashboardGoldAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#85431E" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#85431E" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {areaPath && <path d={areaPath} fill="url(#dashboardGoldAreaGrad)" />}

              {splinePath && (
                <path
                  d={splinePath}
                  fill="none"
                  stroke="url(#dashboardGoldSplineGrad)"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="drop-shadow-[0_1px_3px_rgba(133,67,30,0.35)]"
                />
              )}

              {points.map((pt, idx) => (
                <g key={`pt-${idx}`}>
                  {idx === 0 && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="8"
                      fill="#85431E"
                      opacity="0.3"
                      className="animate-ping"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="4.5"
                    fill="#FFFFFF"
                    stroke="#451A03"
                    strokeWidth="2"
                  />
                  <circle cx={pt.x} cy={pt.y} r="2" fill="#451A03" />
                </g>
              ))}
            </svg>
          </div>

          {/* 5. FIFTH ROW: Precipitation Probability Badges */}
          <div className="grid mt-2" style={{ gridTemplateColumns: `repeat(${displayHours.length}, ${ITEM_WIDTH}px)` }}>
            {displayHours.map((h, idx) => (
              <div key={`pop-${idx}`} className="flex items-center justify-center">
                <div className="inline-flex items-center gap-0.5 rounded-full bg-[#1C0A07]/10 border border-[#85431E]/30 px-1.5 py-0.5 shadow-xs">
                  <Droplet className="h-2.5 w-2.5 text-[#0369A1] fill-[#0369A1]/40 shrink-0" />
                  <span className="text-[10px] font-black text-[#0C4A6E]">
                    {h.rainProbPct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. BOTTOM ROW: "48-hour forecast →" CTA Button in Gold/Dark Style */}
      <div className="mt-3 flex items-center justify-end pr-1">
        <button
          onClick={onOpen48HourForecast}
          className="group inline-flex items-center gap-1.5 rounded-full border border-[#85431E]/70 bg-gradient-to-r from-[#1C0A07] via-[#2D120B] to-[#1C0A07] px-4 py-1.5 text-xs font-black text-[#F7DDBE] shadow-[0_2px_8px_rgba(133,67,30,0.3)] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-[#F7DDBE]"
        >
          <span className="tracking-wide">48-hour forecast</span>
          <ChevronRight className="h-3.5 w-3.5 text-[#FF9933] transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}

import * as React from "react";
import { Globe, Activity } from "lucide-react";
import type { DashboardAlert } from "@/data/mockDashboardData";

interface RotatingEarthGlobeProps {
  alerts?: DashboardAlert[];
  size?: number;
  className?: string;
  onSelectAlert?: (alert: DashboardAlert) => void;
}

// Low-poly / dot matrix representation of major continental landmasses
const CONTINENT_POINTS: [number, number][] = [
  // India & South Asia
  [20.59, 78.96], [28.61, 77.20], [19.07, 72.87], [13.08, 80.27], [22.57, 88.36],
  [12.97, 77.59], [26.84, 80.94], [23.02, 72.57], [17.38, 78.48], [15.31, 75.71],
  [25.59, 85.13], [21.14, 79.08], [24.58, 73.68], [31.10, 77.17], [34.08, 74.79],
  [27.50, 89.00], [23.68, 90.35], [7.87, 80.77], [28.39, 84.12], [30.37, 69.34],
  // East & Southeast Asia
  [35.86, 104.19], [39.90, 116.40], [31.23, 121.47], [23.12, 113.26], [36.20, 138.25],
  [35.67, 139.65], [37.56, 126.97], [14.05, 108.27], [13.75, 100.50], [-0.78, 113.92],
  [-6.20, 106.84], [1.35, 103.81], [14.59, 120.98],
  // Middle East & Central Asia
  [32.42, 53.68], [24.71, 46.67], [25.20, 55.27], [38.96, 35.24], [41.00, 28.97],
  [48.01, 66.92], [41.37, 64.58], [34.55, 69.20],
  // Europe
  [51.16, 10.45], [48.85, 2.35], [51.50, -0.12], [41.87, 12.56], [40.41, -3.70],
  [55.75, 37.61], [52.22, 21.01], [59.32, 18.06], [60.47, 8.46], [50.85, 4.35],
  // Africa
  [9.08, 8.67], [26.82, 30.80], [30.04, 31.23], [-30.55, 22.93], [-1.29, 36.82],
  [0.34, 32.58], [14.71, -17.46], [7.53, -5.54], [5.60, -0.18], [-4.44, 15.26],
  [-18.66, 35.52], [36.75, 3.05], [33.88, -7.58],
  // North America
  [37.09, -95.71], [40.71, -74.00], [34.05, -118.24], [41.87, -87.62], [29.76, -95.36],
  [56.13, -106.34], [45.42, -75.69], [49.28, -123.12], [23.63, -102.55], [19.43, -99.13],
  // South America
  [-14.23, -51.92], [-23.55, -46.63], [-22.90, -43.17], [-38.41, -63.61], [-34.60, -58.38],
  [-9.18, -75.01], [-12.04, -77.04], [4.57, -74.29], [-35.67, -71.54],
  // Australia & Oceania
  [-25.27, 133.77], [-33.86, 151.20], [-37.81, 144.96], [-27.46, 153.02], [-31.95, 115.86],
  [-40.90, 174.88], [-36.84, 174.76]
];

export function RotatingEarthGlobe({
  alerts = [],
  size = 230,
  className = "",
  onSelectAlert,
}: RotatingEarthGlobeProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const rotAngleRef = React.useRef<number>(0);
  const isDraggingRef = React.useRef<boolean>(false);
  const lastMouseXRef = React.useRef<number>(0);

  // Safe alerts collection
  const safeAlerts = React.useMemo(() => {
    return Array.isArray(alerts) ? alerts.filter(Boolean) : [];
  }, [alerts]);

  React.useEffect(() => {
    let animId: number;
    let isMounted = true;

    const renderGlobe = () => {
      if (!isMounted) return;
      try {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const width = canvas.clientWidth || size;
        const height = canvas.clientHeight || size;

        if (width <= 0 || height <= 0) return;

        if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
          canvas.width = width * dpr;
          canvas.height = height * dpr;
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);

        const cx = width / 2;
        const cy = height / 2;
        const radius = Math.min(cx, cy) - 16;

        // Auto-rotation when not dragging
        if (!isDraggingRef.current) {
          rotAngleRef.current += 0.005;
        }
        const rotAngle = rotAngleRef.current;
        const tilt = 0.28; // ~16 deg axial tilt

        // 1. Atmosphere Ambient Outer Glow (Honey Garlic & Whiskey Sour)
        const atmosGrad = ctx.createRadialGradient(cx, cy, radius * 0.9, cx, cy, radius * 1.35);
        atmosGrad.addColorStop(0, "rgba(211, 152, 88, 0.25)");
        atmosGrad.addColorStop(0.5, "rgba(133, 67, 30, 0.15)");
        atmosGrad.addColorStop(1, "transparent");

        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.3, 0, Math.PI * 2);
        ctx.fillStyle = atmosGrad;
        ctx.fill();

        // 2. Globe Dark Base Sphere (Burnt Coffee Core)
        const oceanGrad = ctx.createRadialGradient(
          cx - radius * 0.35,
          cy - radius * 0.35,
          radius * 0.1,
          cx,
          cy,
          radius
        );
        oceanGrad.addColorStop(0, "#421A13");
        oceanGrad.addColorStop(0.55, "#2E120D");
        oceanGrad.addColorStop(1, "#180704");

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = oceanGrad;
        ctx.fill();

        // Outer Limb Border Ring (Whiskey Sour)
        ctx.strokeStyle = "rgba(211, 152, 88, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Clip drawing inside the 3D sphere
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.clip();

        // Helper function to project (lat, lng) to 3D sphere (x, y, z)
        const project = (latDeg: number, lngDeg: number): { x: number; y: number; z: number; visible: boolean } => {
          const phi = (latDeg * Math.PI) / 180;
          const theta = (lngDeg * Math.PI) / 180 + rotAngle;

          // Spherical 3D rotation
          let x = Math.cos(phi) * Math.sin(theta);
          let y = -Math.sin(phi);
          let z = Math.cos(phi) * Math.cos(theta);

          // Apply axial tilt around X axis
          const yTilted = y * Math.cos(tilt) - z * Math.sin(tilt);
          const zTilted = y * Math.sin(tilt) + z * Math.cos(tilt);

          return {
            x: cx + x * radius,
            y: cy + yTilted * radius,
            z: zTilted,
            visible: zTilted > 0.05,
          };
        };

        // 3. Draw Latitude Parallels (Whiskey Sour / Amber Wireframe)
        const latitudes = [-60, -30, 0, 30, 60];
        latitudes.forEach((lat) => {
          ctx.beginPath();
          let started = false;
          for (let lng = 0; lng <= 360; lng += 10) {
            const pt = project(lat, lng);
            if (pt.visible) {
              if (!started) {
                ctx.moveTo(pt.x, pt.y);
                started = true;
              } else {
                ctx.lineTo(pt.x, pt.y);
              }
            } else {
              started = false;
            }
          }
          ctx.strokeStyle = lat === 0 ? "rgba(211, 152, 88, 0.4)" : "rgba(211, 152, 88, 0.16)";
          ctx.lineWidth = lat === 0 ? 1.2 : 0.7;
          ctx.stroke();
        });

        // 4. Draw Longitude Meridians
        for (let lng = 0; lng < 360; lng += 45) {
          ctx.beginPath();
          let started = false;
          for (let lat = -80; lat <= 80; lat += 5) {
            const pt = project(lat, lng);
            if (pt.visible) {
              if (!started) {
                ctx.moveTo(pt.x, pt.y);
                started = true;
              } else {
                ctx.lineTo(pt.x, pt.y);
              }
            } else {
              started = false;
            }
          }
          ctx.strokeStyle = "rgba(211, 152, 88, 0.14)";
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }

        // 5. Draw Continents Landmass Matrix Dots (Honey Garlic & Whiskey Sour glow)
        CONTINENT_POINTS.forEach(([lat, lng]) => {
          const pt = project(lat, lng);
          if (pt.visible) {
            const depthAlpha = Math.max(0.25, pt.z);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 2.2 * depthAlpha, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(211, 152, 88, ${0.7 * depthAlpha})`;
            ctx.fill();
          }
        });

        // 6. Draw Real Live Disaster Incident Markers
        const pulseTime = Date.now() * 0.003;
        safeAlerts.forEach((alert) => {
          const lat = alert?.coordinates?.lat ?? 20.59;
          const lng = alert?.coordinates?.lng ?? 78.96;
          const pt = project(lat, lng);

          if (pt.visible) {
            const sev = (alert?.severity || "medium").toLowerCase();
            const color =
              sev === "critical"
                ? "#ef4444"
                : sev === "high"
                ? "#D39858"
                : sev === "medium"
                ? "#85431E"
                : "#D39858";

            const depthScale = Math.max(0.4, pt.z);

            // Pulsing Radar Ring
            const pulseRadius = (6 + Math.sin(pulseTime) * 4) * depthScale;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pulseRadius, 0, Math.PI * 2);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // Center Solid Core
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 3.5 * depthScale, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });

        // 7. Specular Top Surface Reflection (Glass Curvature)
        const specGrad = ctx.createRadialGradient(
          cx - radius * 0.45,
          cy - radius * 0.45,
          radius * 0.05,
          cx,
          cy,
          radius
        );
        specGrad.addColorStop(0, "rgba(211, 152, 88, 0.25)");
        specGrad.addColorStop(0.4, "rgba(211, 152, 88, 0.04)");
        specGrad.addColorStop(1, "transparent");

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = specGrad;
        ctx.fill();

        ctx.restore();
      } catch (err) {
        // Safe swallow of canvas animation hiccups
      }

      if (isMounted) {
        animId = requestAnimationFrame(renderGlobe);
      }
    };

    renderGlobe();

    return () => {
      isMounted = false;
      cancelAnimationFrame(animId);
    };
  }, [size, safeAlerts]);

  // Drag & Touch interaction to spin globe manually on mouse and mobile/tablet
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMouseXRef.current = e.clientX;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMouseXRef.current;
    lastMouseXRef.current = e.clientX;
    rotAngleRef.current += dx * 0.01;
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      isDraggingRef.current = true;
      lastMouseXRef.current = e.touches[0].clientX;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current || e.touches.length === 0) return;
    const dx = e.touches[0].clientX - lastMouseXRef.current;
    lastMouseXRef.current = e.touches[0].clientX;
    rotAngleRef.current += dx * 0.01;
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      className={`rakshak-gold-alert-card relative flex flex-col items-center justify-center rounded-3xl p-4 sm:p-5 border border-[#85431E]/40 shadow-xl backdrop-blur-xl transition-all duration-300 hover:border-[#85431E]/70 group select-none ${className}`}
      aria-label="3D Rotating Earth Globe"
    >
      {/* Header Pill — Gold Plated */}
      <div className="relative z-10 flex items-center justify-between w-full mb-2">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BA7B3C]/30 border border-[#85431E]/50 text-[10px] font-black uppercase tracking-wider text-[#111111] shadow-xs">
          <Globe className="h-3 w-3 text-[#85431E] animate-spin" style={{ animationDuration: "12s" }} />
          <span>GLOBAL MONITOR</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] font-black text-[#111111] bg-[#BA7B3C]/30 border border-[#85431E]/50 px-2.5 py-0.5 rounded-full shadow-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-[#14532D] animate-pulse" />
          <span>{safeAlerts.length} INCIDENTS</span>
        </div>
      </div>

      {/* 3D Canvas with Touch & Mouse support */}
      <div
        className="relative z-10 flex items-center justify-center my-1 cursor-grab active:cursor-grabbing touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <canvas
          ref={canvasRef}
          style={{ width: size, height: size }}
          className="transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>

      {/* Globe Footer Stats — Gold Plated Well */}
      <div className="relative z-10 mt-2.5 flex items-center justify-between w-full px-3 py-1.5 rounded-2xl bg-[#BA7B3C]/25 border border-[#85431E]/40 shadow-inner text-[10px]">
        <div className="flex items-center gap-1.5 text-[#2E120D] font-bold">
          <Activity className="h-3 w-3 text-[#85431E]" />
          <span>Real-Time Geospatial Projection</span>
        </div>
        <span className="font-mono font-black text-[#111111]">360° RADAR</span>
      </div>
    </div>
  );
}

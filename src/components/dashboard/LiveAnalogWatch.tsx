import * as React from "react";
import { Clock } from "lucide-react";

interface LiveAnalogWatchProps {
  size?: number;
  className?: string;
}

export function LiveAnalogWatch({ size = 180, className = "" }: LiveAnalogWatchProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [digitalTime, setDigitalTime] = React.useState<string>("");
  const [dateStr, setDateStr] = React.useState<string>("");
  const [timezoneStr, setTimezoneStr] = React.useState<string>("");

  React.useEffect(() => {
    let animId: number;
    let isMounted = true;

    const renderClock = () => {
      if (!isMounted) return;
      try {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const width = canvas.clientWidth || size;
        const height = canvas.clientHeight || size;

        if (width <= 0 || height <= 0) return;

        const targetW = Math.round(width * dpr);
        const targetH = Math.round(height * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);

        const cx = width / 2;
        const cy = height / 2;
        const radius = Math.min(cx, cy) - 6;
        if (radius <= 0) {
          ctx.restore();
          return;
        }

        const now = new Date();
        const ms = now.getMilliseconds();
        const s = now.getSeconds() + ms / 1000;
        const m = now.getMinutes() + s / 60;
        const h = (now.getHours() % 12) + m / 60;

        // 1. Dial Outer Metallic Champagne Gold Bezel Rim
        const rimGradient = ctx.createRadialGradient(cx, cy, Math.max(0, radius * 0.4), cx, cy, radius);
        rimGradient.addColorStop(0, "#F7DDBE");
        rimGradient.addColorStop(0.45, "#E2B887");
        rimGradient.addColorStop(0.85, "#CA9052");
        rimGradient.addColorStop(1, "#A86E30");

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = rimGradient;
        ctx.fill();

        // Outer Specular Highlight Ring (Honey Garlic / Bronze)
        ctx.strokeStyle = "#85431E";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner Ambient Glow Ring
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(0, radius - 4), 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(133, 67, 30, 0.4)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // 2. Dial Sheen
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(0, radius - 6), 0, Math.PI * 2);
        ctx.clip();

        const sheenGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
        sheenGrad.addColorStop(0, "rgba(255, 255, 255, 0.45)");
        sheenGrad.addColorStop(0.35, "rgba(255, 255, 255, 0.15)");
        sheenGrad.addColorStop(0.5, "transparent");
        sheenGrad.addColorStop(1, "rgba(133, 67, 30, 0.2)");

        ctx.fillStyle = sheenGrad;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
        ctx.restore();

        // 3. Tick Marks (12 Major Hour Markers + 60 Minute Pips)
        for (let i = 0; i < 60; i++) {
          const angle = (i * Math.PI) / 30 - Math.PI / 2;
          const isHour = i % 5 === 0;
          const isCardinal = i % 15 === 0;

          const innerR = isCardinal
            ? radius * 0.72
            : isHour
            ? radius * 0.78
            : radius * 0.86;
          const outerR = radius * 0.9;

          const x1 = cx + Math.cos(angle) * innerR;
          const y1 = cy + Math.sin(angle) * innerR;
          const x2 = cx + Math.cos(angle) * outerR;
          const y2 = cy + Math.sin(angle) * outerR;

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);

          if (isCardinal) {
            ctx.strokeStyle = "#111111";
            ctx.lineWidth = 2.8;
          } else if (isHour) {
            ctx.strokeStyle = "#2E120D";
            ctx.lineWidth = 2.0;
          } else {
            ctx.strokeStyle = "rgba(52, 21, 15, 0.45)";
            ctx.lineWidth = 1.2;
          }
          ctx.stroke();
        }

        // Hour Numbers for 12, 3, 6, 9
        ctx.font = "bold 11px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#111111";
        ctx.fillText("12", cx, cy - radius * 0.62);
        ctx.fillText("3", cx + radius * 0.62, cy);
        ctx.fillText("6", cx, cy + radius * 0.62);
        ctx.fillText("9", cx - radius * 0.62, cy);

        // Subtle Branding inside Clock Face
        ctx.font = "bold 7px Inter, sans-serif";
        ctx.fillStyle = "#34150F";
        ctx.fillText("NEOC SYNC", cx, cy - radius * 0.28);

        // 4. Hour Hand
        const hourAngle = (h * Math.PI) / 6 - Math.PI / 2;
        const hourLen = radius * 0.48;
        const hourBackLen = radius * 0.12;

        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(hourAngle) * hourBackLen, cy - Math.sin(hourAngle) * hourBackLen);
        ctx.lineTo(cx + Math.cos(hourAngle) * hourLen, cy + Math.sin(hourAngle) * hourLen);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 3.8;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.restore();

        // 5. Minute Hand
        const minAngle = (m * Math.PI) / 30 - Math.PI / 2;
        const minLen = radius * 0.68;
        const minBackLen = radius * 0.14;

        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(minAngle) * minBackLen, cy - Math.sin(minAngle) * minBackLen);
        ctx.lineTo(cx + Math.cos(minAngle) * minLen, cy + Math.sin(minAngle) * minLen);
        ctx.strokeStyle = "#2E120D";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.restore();

        // 6. Smooth Sweeping Second Hand
        const secAngle = (s * Math.PI) / 30 - Math.PI / 2;
        const secLen = radius * 0.82;
        const secBackLen = radius * 0.2;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(secAngle) * secBackLen, cy - Math.sin(secAngle) * secBackLen);
        ctx.lineTo(cx + Math.cos(secAngle) * secLen, cy + Math.sin(secAngle) * secLen);
        ctx.strokeStyle = "#85431E";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        const pipR = radius * 0.58;
        const pipX = cx + Math.cos(secAngle) * pipR;
        const pipY = cy + Math.sin(secAngle) * pipR;
        ctx.beginPath();
        ctx.arc(pipX, pipY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "#85431E";
        ctx.fill();
        ctx.restore();

        // Center Pivot
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#111111";
        ctx.fill();
        ctx.strokeStyle = "#85431E";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
        animId = requestAnimationFrame(renderClock);
      } catch (e) {
        console.error("Analog watch render error:", e);
      }
    };

    renderClock();

    const updateDigital = () => {
      const d = new Date();
      const pad = (n: number) => n.toString().padStart(2, "0");
      setDigitalTime(`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`);
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      setDateStr(`${days[d.getDay()]}, ${pad(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()}`);
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz && (tz.includes("Kolkata") || tz.includes("Calcutta"))) {
          setTimezoneStr("IST (UTC+5:30)");
        } else {
          setTimezoneStr("Local Device Time");
        }
      } catch {
        setTimezoneStr("IST (UTC+5:30)");
      }
    };

    updateDigital();
    const digInterval = setInterval(updateDigital, 1000);

    return () => {
      isMounted = false;
      cancelAnimationFrame(animId);
      clearInterval(digInterval);
    };
  }, [size]);

  return (
    <div
      className={`rakshak-gold-alert-card relative flex flex-col items-center justify-center rounded-3xl p-4 sm:p-5 border border-[#85431E]/40 shadow-xl backdrop-blur-xl transition-all duration-300 hover:border-[#85431E]/70 group ${className}`}
      aria-label="Command Center Precision Clock"
    >
      {/* Clock Face Header Pill — Gold Plated */}
      <div className="relative z-10 flex items-center gap-1.5 mb-2.5 px-3 py-1 rounded-full bg-[#BA7B3C]/30 border border-[#85431E]/50 text-[10px] font-black uppercase tracking-wider text-[#111111] shadow-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-[#14532D] animate-ping" />
        <span className="text-[#111111] font-black">COMMAND CLOCK</span>
      </div>

      {/* Analog Canvas */}
      <div className="relative z-10 flex items-center justify-center my-1">
        <canvas
          ref={canvasRef}
          style={{ width: size, height: size }}
          className="cursor-pointer transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>

      {/* Digital Time & Date Readout — Gold Plated Readout Well */}
      <div className="relative z-10 mt-3 text-center w-full rounded-2xl p-2.5 bg-[#BA7B3C]/25 border border-[#85431E]/40 shadow-inner">
        <div className="font-mono text-lg sm:text-xl font-black tracking-tight text-[#111111] flex items-center justify-center gap-1">
          <span>{digitalTime}</span>
        </div>
        <div className="text-[11px] font-bold text-[#2E120D] tracking-wide mt-0.5">
          {dateStr}
        </div>
        <div className="text-[9px] font-mono font-black text-[#34150F] mt-1 flex items-center justify-center gap-1">
          <Clock className="h-2.5 w-2.5 text-[#85431E]" />
          <span className="truncate max-w-[130px]">{timezoneStr}</span>
        </div>
      </div>
    </div>
  );
}

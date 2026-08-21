import * as React from "react";
import { cn } from "@/lib/utils";

interface HourglassLoaderProps {
  message?: string;
  submessage?: string;
  size?: "sm" | "md" | "lg";
  modal?: boolean;
  className?: string;
}

export function AnimatedHourglassSvg({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const sizeMap = {
    sm: { w: 32, h: 42 },
    md: { w: 48, h: 62 },
    lg: { w: 64, h: 84 },
  }[size];

  return (
    <div
      className={cn(
        "relative flex items-center justify-center",
        className
      )}
      aria-hidden="true"
    >
      {/* Outer ambient glow */}
      <div className="absolute inset-0 -m-3 rounded-full bg-primary/20 blur-xl animate-pulse" />

      {/* Rotating Hourglass Frame */}
      <svg
        width={sizeMap.w}
        height={sizeMap.h}
        viewBox="0 0 48 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-[hourglass-rotate_4s_cubic-bezier(0.77,0,0.175,1)_infinite]"
      >
        <defs>
          <linearGradient id="glassGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.85)" />
            <stop offset="50%" stopColor="rgba(255, 255, 255, 0.2)" />
            <stop offset="100%" stopColor="rgba(255, 255, 255, 0.6)" />
          </linearGradient>
          <linearGradient id="sandGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(28, 100%, 65%)" />
            <stop offset="100%" stopColor="hsl(15, 95%, 55%)" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Top & Bottom Caps */}
        <rect x="4" y="2" width="40" height="4" rx="2" fill="url(#glassGradient)" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
        <rect x="4" y="58" width="40" height="4" rx="2" fill="url(#glassGradient)" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />

        {/* Hourglass Glass Shell */}
        <path
          d="M8 6 H40 C40 22, 28 28, 24 32 C20 28, 8 22, 8 6 Z M8 58 H40 C40 42, 28 36, 24 32 C20 36, 8 42, 8 58 Z"
          fill="rgba(255, 255, 255, 0.06)"
          stroke="url(#glassGradient)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Sand Stream in Middle Neck */}
        <line
          x1="24"
          y1="30"
          x2="24"
          y2="54"
          stroke="url(#sandGradient)"
          strokeWidth="2.5"
          strokeDasharray="4 2"
          strokeLinecap="round"
          className="animate-[sand-trickle_0.8s_linear_infinite]"
          filter="url(#glow)"
        />

        {/* Top Bulb Sand (Draining) */}
        <path
          d="M12 10 H36 C34 22, 28 27, 24 30 C20 27, 14 22, 12 10 Z"
          fill="url(#sandGradient)"
          className="origin-top animate-pulse"
          opacity="0.9"
        />

        {/* Bottom Bulb Sand (Accumulating) */}
        <path
          d="M12 56 H36 C35 48, 28 44, 24 42 C20 44, 13 48, 12 56 Z"
          fill="url(#sandGradient)"
          opacity="0.95"
          filter="url(#glow)"
        />

        {/* Floating Light Sparkles */}
        <circle cx="16" cy="18" r="1" fill="#fff" opacity="0.8" />
        <circle cx="32" cy="48" r="1.2" fill="#fff" opacity="0.8" />
      </svg>
    </div>
  );
}

export function HourglassLoader({
  message = "Synchronizing disaster intelligence…",
  submessage = "Connecting to National Emergency Operations Network",
  size = "md",
  modal = false,
  className,
}: HourglassLoaderProps) {
  const content = (
    <div
      role="status"
      aria-live="polite"
      aria-label={message}
      className={cn(
        "flex flex-col items-center justify-center gap-4 text-center select-none",
        modal
          ? "liquid-glass-elevated p-8 sm:p-10 rounded-3xl max-w-sm w-full mx-4 shadow-2xl animate-scale-in"
          : "p-6",
        className
      )}
    >
      <AnimatedHourglassSvg size={size} />

      <div className="space-y-1 mt-2">
        <p className="text-sm font-bold tracking-tight text-foreground sm:text-base">
          {message}
        </p>
        {submessage && (
          <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
            {submessage}
          </p>
        )}
      </div>

      {/* Subtle pulsing live indicator */}
      <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping-slow" />
        <span>NDMA DEFENSE GRID ACTIVE</span>
      </div>
    </div>
  );

  if (modal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in">
        {content}
      </div>
    );
  }

  return content;
}

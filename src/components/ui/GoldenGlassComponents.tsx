import * as React from "react";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// 1. GoldenGlassPanel — Master Outer Container
// ─────────────────────────────────────────────────────────────────────────────
export interface GoldenGlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
}

export function GoldenGlassPanel({
  children,
  className,
  glow = false,
  ...props
}: GoldenGlassPanelProps) {
  return (
    <div
      className={cn(
        "luxury-glass-panel relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-6 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none transition-all duration-300",
        glow && "shadow-[0_20px_50px_rgba(186,123,60,0.38),inset_0_1px_2.5px_rgba(255,255,255,0.9)]",
        className
      )}
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      {...props}
    >
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. GoldenGlassCard — Inner Surface Container
// ─────────────────────────────────────────────────────────────────────────────
export interface GoldenGlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export function GoldenGlassCard({
  children,
  className,
  hoverable = false,
  ...props
}: GoldenGlassCardProps) {
  return (
    <div
      className={cn(
        "luxury-glass-card relative overflow-hidden rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/45 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.45),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md text-black transition-all duration-300",
        hoverable && "hover:shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_10px_24px_rgba(80,40,15,0.2)] hover:brightness-[1.02] cursor-pointer",
        className
      )}
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      {...props}
    >
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. GoldenGlassButton — Interactive Action Button
// ─────────────────────────────────────────────────────────────────────────────
export interface GoldenGlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "black" | "gold" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export function GoldenGlassButton({
  variant = "black",
  size = "md",
  children,
  className,
  ...props
}: GoldenGlassButtonProps) {
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs rounded-xl gap-1.5",
    md: "px-4 py-2 text-xs sm:text-sm rounded-xl gap-2",
    lg: "px-5 py-2.5 text-sm sm:text-base rounded-2xl gap-2.5",
  };

  const variantClasses = {
    black:
      "bg-black text-[#E8C89A] border border-black/40 hover:bg-black/90 active:scale-95 shadow-md",
    gold: "bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black border border-black/30 hover:brightness-105 active:scale-95 shadow-md font-black",
    danger:
      "bg-[#7A1F10] text-[#E8C89A] border border-[#8A2B18] hover:bg-[#8A2B18] active:scale-95 shadow-md font-black",
    outline:
      "bg-black/10 hover:bg-black/20 text-black border border-black/30 active:scale-95 shadow-inner font-bold",
  };

  return (
    <button
      className={cn(
        "luxury-glass-button inline-flex items-center justify-center font-black select-none cursor-pointer disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      {...props}
    >
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. GoldenGlassBadge — Status / Classification Pill
// ─────────────────────────────────────────────────────────────────────────────
export interface GoldenGlassBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "live"
    | "verified"
    | "simulation"
    | "critical"
    | "warning"
    | "success"
    | "neutral";
  children: React.ReactNode;
}

export function GoldenGlassBadge({
  variant = "neutral",
  children,
  className,
  ...props
}: GoldenGlassBadgeProps) {
  const variantStyles = {
    live: "bg-black text-[#E8C89A] border-black shadow-xs",
    verified: "bg-[#1E4D2B] text-[#E8C89A] border-[#1E4D2B] shadow-xs",
    simulation: "bg-[#4A2E12] text-[#F5D8B4] border-[#4A2E12] shadow-xs",
    critical: "bg-[#7A1F10] text-[#F5D8B4] border-[#8A2B18] shadow-xs animate-pulse",
    warning: "bg-[#8A5A00] text-[#F5D8B4] border-[#8A5A00] shadow-xs",
    success: "bg-[#1E4D2B] text-[#F5D8B4] border-[#1E4D2B] shadow-xs",
    neutral: "bg-black/12 text-black border-black/25 shadow-inner",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-wider",
        variantStyles[variant],
        className
      )}
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      {...props}
    >
      {children}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. GoldenGlassKPI — Standard Command KPI Widget
// ─────────────────────────────────────────────────────────────────────────────
export interface GoldenGlassKPIProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon: React.ElementType;
  source?: string;
  trend?: "up" | "down" | "neutral";
  status?: "normal" | "critical" | "warning" | "optimal";
  className?: string;
}

export function GoldenGlassKPI({
  label,
  value,
  subValue,
  icon: Icon,
  source = "LIVE DATA",
  status = "normal",
  className,
}: GoldenGlassKPIProps) {
  const borderStatus = {
    normal: "border-black/25",
    critical: "border-[#8A2B18]/70 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/40 to-[#8A2B18]/25",
    warning: "border-[#8A5A00]/70 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/40 to-[#8A5A00]/25",
    optimal: "border-[#1E4D2B]/70 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/40 to-[#1E4D2B]/25",
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-gradient-to-b from-[#E8C89A]/45 via-[#D49D60]/40 to-[#BA7B3C]/40 p-4 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.45),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md text-black flex flex-col justify-between",
        borderStatus[status],
        className
      )}
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-black">
        <span className="truncate pr-2">{label}</span>
        <Icon className="h-4 w-4 shrink-0 text-black stroke-[2.5]" />
      </div>

      <div className="my-2">
        <div className="text-2xl sm:text-3xl font-black text-black font-mono tracking-tight">
          {value}
        </div>
        {subValue && (
          <div className="text-[11px] font-bold text-black/85 mt-0.5 truncate">
            {subValue}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[9.5px] font-black text-black/80 pt-1 border-t border-black/15">
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-black animate-pulse" />
          {source}
        </span>
        <span className="font-mono opacity-80">VERIFIED</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. GoldenGlassTable — High-Density Command Table
// ─────────────────────────────────────────────────────────────────────────────
export interface GoldenGlassTableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  children: React.ReactNode;
}

export function GoldenGlassTable({ children, className, ...props }: GoldenGlassTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-black/25 bg-black/5 shadow-inner">
      <table
        className={cn(
          "w-full text-left text-xs font-bold text-black border-collapse",
          className
        )}
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

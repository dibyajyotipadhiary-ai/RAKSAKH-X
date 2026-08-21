import * as React from "react";
import { cn } from "@/lib/utils";
import type { SeverityLevel } from "@/types";

// ─────────────────────────────────────────────────────────────────────────────
// ProgressBar
// ─────────────────────────────────────────────────────────────────────────────

type ProgressVariant = "primary" | "success" | "warning" | "danger" | SeverityLevel;

const PROGRESS_TRACK_CLS: Record<ProgressVariant, string> = {
  primary:  "bg-primary",
  success:  "bg-severity-low",
  warning:  "bg-severity-moderate",
  danger:   "bg-severity-critical",
  critical: "bg-severity-critical",
  high:     "bg-severity-high",
  medium:   "bg-severity-moderate",
  low:      "bg-severity-low",
  info:     "bg-severity-info",
};

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 0–100 */
  value: number;
  /** Animated indefinite loading bar */
  indeterminate?: boolean;
  variant?: ProgressVariant;
  size?: "xs" | "sm" | "md" | "lg";
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
}

const PROGRESS_HEIGHT: Record<NonNullable<ProgressBarProps["size"]>, string> = {
  xs: "h-0.5",
  sm: "h-1",
  md: "h-2",
  lg: "h-3",
};

function ProgressBar({
  value, indeterminate, variant = "primary", size = "sm",
  showLabel, label, animated = true, className, ...props
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const fillCls = PROGRESS_TRACK_CLS[variant];

  return (
    <div className="flex flex-col gap-1.5" {...props}>
      {(label || showLabel) && (
        <div className="flex items-center justify-between">
          {label && <span className="text-xs text-muted-foreground">{label}</span>}
          {showLabel && <span className="text-xs font-mono font-medium text-foreground">{clamped}%</span>}
        </div>
      )}
      <div
        className={cn("w-full overflow-hidden rounded-full bg-[#1C0A07] shadow-[inset_1.5px_1.5px_3px_rgba(0,0,0,0.85),inset_-1px_-1px_2px_rgba(133,67,30,0.15),0_0.5px_0_rgba(211,152,88,0.15)] border border-[#D39858]/15", PROGRESS_HEIGHT[size], className)}
        role="progressbar"
        aria-valuenow={indeterminate ? undefined : clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress"}
        aria-busy={indeterminate}
      >
        {indeterminate ? (
          <div className={cn("h-full w-1/3 rounded-full", fillCls, "animate-[progress-indeterminate_1.5s_ease-in-out_infinite]")} />
        ) : (
          <div
            className={cn(
              "h-full rounded-full",
              fillCls,
              animated && "transition-[width] duration-500 ease-out",
            )}
            style={{ width: `${clamped}%` }}
          />
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ConfidenceMeter
// ─────────────────────────────────────────────────────────────────────────────

export interface ConfidenceMeterProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 0–100 */
  value: number;
  label?: string;
  showValue?: boolean;
  size?: "sm" | "md" | "lg";
}

function ConfidenceMeter({ value, label = "Confidence", showValue = true, size = "md", className, ...props }: ConfidenceMeterProps) {
  const clamped = Math.min(100, Math.max(0, value));

  const fillCls =
    clamped >= 80 ? "bg-severity-low shadow-[0_0_8px_rgba(16,185,129,0.4)]"      :
    clamped >= 50 ? "bg-severity-moderate shadow-[0_0_8px_rgba(211,152,88,0.4)]"  :
    "bg-severity-critical shadow-[0_0_8px_rgba(239,68,68,0.4)]";

  const textCls =
    clamped >= 80 ? "text-severity-low"      :
    clamped >= 50 ? "text-severity-moderate"  :
    "text-severity-critical";

  const confidenceLabel =
    clamped >= 80 ? "High"   :
    clamped >= 50 ? "Medium" :
    "Low";

  const segSize = size === "sm" ? "h-1.5" : size === "lg" ? "h-3" : "h-2";

  // 10 segments
  const segments = 10;
  const filled = Math.round((clamped / 100) * segments);

  return (
    <div className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        {showValue && (
          <span className={cn("text-xs font-mono font-bold", textCls)}>
            {clamped}% <span className="font-normal text-muted-foreground">({confidenceLabel})</span>
          </span>
        )}
      </div>

      {/* Segmented bar */}
      <div
        className="flex gap-1 p-1 rounded-xl bg-[#1C0A07] shadow-[inset_2px_2px_5px_rgba(0,0,0,0.8),inset_-1px_-1px_3px_rgba(133,67,30,0.15)] border border-[#D39858]/15"
        role="meter"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}: ${clamped}% (${confidenceLabel} confidence)`}
      >
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "flex-1 rounded-sm transition-all duration-300",
              segSize,
              i < filled ? fillCls : "bg-[#250E0A] opacity-40",
            )}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}

export { ProgressBar, ConfidenceMeter };

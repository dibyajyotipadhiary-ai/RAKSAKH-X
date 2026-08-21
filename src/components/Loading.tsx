import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { HourglassLoader, AnimatedHourglassSvg } from "@/components/ui/hourglass-loader";

// ─────────────────────────────────────────────────────────────────────────────
// LoadingSpinner — upgraded with liquid glass glow
// ─────────────────────────────────────────────────────────────────────────────

interface LoadingSpinnerProps {
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const SPINNER_SIZE = {
  xs: "h-3.5 w-3.5 border",
  sm: "h-4 w-4 border-2",
  md: "h-7 w-7 border-2",
  lg: "h-10 w-10 border-[3px]",
};

export function LoadingSpinner({ size = "md", className }: LoadingSpinnerProps) {
  return (
    <span
      className={cn(
        "inline-block animate-spin rounded-full border-border/80 border-t-primary shadow-[0_0_12px_rgba(255,153,51,0.3)]",
        SPINNER_SIZE[size],
        className,
      )}
      role="status"
      aria-label="Loading"
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LoadingPage — full-panel Apple-inspired Hourglass Preloader
// ─────────────────────────────────────────────────────────────────────────────

interface LoadingPageProps {
  message?: string;
  submessage?: string;
  className?: string;
}

export function LoadingPage({
  message = "COLLECTING DATA FROM APIs...",
  submessage,
  className,
}: LoadingPageProps) {
  return (
    <div
      role="status"
      aria-label="COLLECTING DATA FROM APIs..."
      className={cn("flex min-h-[460px] flex-col items-center justify-center p-6 select-none", className)}
    >
      <div className="flex flex-col items-center justify-center space-y-4 text-center">
        <AnimatedHourglassSvg size="md" />
        <div className="mt-2 space-y-1">
          <p
            className="text-base sm:text-lg font-bold tracking-wider text-center animate-pulse"
            style={{
              fontFamily: '"Palatino Linotype", Palatino, "Book Antiqua", serif',
              color: "#000000",
            }}
          >
            COLLECTING DATA FROM APIs...
          </p>
          {submessage && (
            <p className="text-xs font-bold text-[#2E120D]/90">{submessage}</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Skeleton primitives with Liquid Glass shimmer
// ─────────────────────────────────────────────────────────────────────────────

export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      className={cn("relative overflow-hidden rounded-xl bg-muted/60 liquid-glass-subtle", className)}
      style={style}
      aria-hidden="true"
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </div>
  );
}

export function CardSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-border liquid-glass p-5 space-y-4" aria-hidden="true">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-3.5 w-full" style={{ width: `${80 + (i * 5) % 20}%` }} />
      ))}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border liquid-glass p-5 space-y-3" aria-hidden="true">
      <div className="flex items-start justify-between">
        <Skeleton className="h-10 w-10 rounded-xl" />
      </div>
      <div className="mt-4 space-y-2">
        <Skeleton className="h-2.5 w-24" />
        <Skeleton className="h-8 w-20" />
      </div>
      <Skeleton className="h-3 w-32" />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LoadingState — inline section loading placeholder with glass polish
// ─────────────────────────────────────────────────────────────────────────────

export function LoadingState({ message, className }: LoadingPageProps) {
  return (
    <div
      role="status"
      aria-label={message ?? "Loading"}
      className={cn(
        "flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-2xl border border-border liquid-glass p-6 text-center",
        className,
      )}
    >
      <AnimatedHourglassSvg size="sm" />
      {message && <p className="text-xs font-semibold text-muted-foreground">{message}</p>}
    </div>
  );
}

export { HourglassLoader };


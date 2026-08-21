import * as React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Card primitives — Apple Liquid Glass Architecture
// ─────────────────────────────────────────────────────────────────────────────

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "liquid-glass rounded-2xl text-card-foreground",
        "transition-all duration-200 ease-out",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-1.5 px-5 pt-5 pb-3.5", className)} {...props} />
  ),
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn("text-base font-bold leading-tight tracking-tight text-foreground", className)} {...props} />
  ),
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn("text-xs text-muted-foreground leading-relaxed", className)} {...props} />
  ),
);
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("px-5 pb-5", className)} {...props} />
  ),
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center px-5 py-3.5 border-t border-border/60", className)} {...props} />
  ),
);
CardFooter.displayName = "CardFooter";

// ─────────────────────────────────────────────────────────────────────────────
// StatCard — Interactive Liquid Glass Metric Card
// ─────────────────────────────────────────────────────────────────────────────

export type TrendDirection = "up" | "down" | "neutral";

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  unit?: string;
  icon?: React.ReactNode;
  /** Colour variant for the icon background */
  iconColor?: "primary" | "critical" | "high" | "moderate" | "low" | "info";
  trend?: {
    direction: TrendDirection;
    value: string;
    label?: string;
  };
  description?: string;
  /** Show a pulsing "live" indicator */
  live?: boolean;
  /** If true, card is clickable */
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

const ICON_COLOR_CLASSES: Record<NonNullable<StatCardProps["iconColor"]>, string> = {
  primary:  "bg-[#85431E]/30 text-[#D39858] border-[#D39858]/30 shadow-sm",
  critical: "bg-severity-critical-bg text-severity-critical border-severity-critical-border",
  high:     "bg-severity-high-bg text-severity-high border-severity-high-border",
  moderate: "bg-severity-moderate-bg text-severity-moderate border-severity-moderate-border",
  low:      "bg-severity-low-bg text-severity-low border-severity-low-border",
  info:     "bg-[#85431E]/20 text-[#D39858] border-[#D39858]/25",
};

function StatCard({
  label, value, unit, icon, iconColor = "primary",
  trend, description, live, onClick, className, ...props
}: StatCardProps) {
  const TrendIcon =
    trend?.direction === "up"   ? TrendingUp   :
    trend?.direction === "down" ? TrendingDown  :
    Minus;

  const trendColor =
    trend?.direction === "up"   ? "text-severity-low"      :
    trend?.direction === "down" ? "text-severity-critical"  :
    "text-muted-foreground";

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter" || e.key === " ") onClick(e as unknown as React.MouseEvent<HTMLDivElement>); } : undefined}
      onClick={onClick}
      className={cn(
        "group relative flex flex-col justify-between rounded-2xl p-4 sm:p-5",
        "liquid-glass",
        onClick ? "liquid-glass-interactive cursor-pointer" : "hover:border-border-strong",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        className,
      )}
      {...props}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          {/* Icon Container with subtle glass border */}
          {icon && (
            <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-sm transition-transform duration-200 group-hover:scale-105", ICON_COLOR_CLASSES[iconColor])}>
              {icon}
            </div>
          )}

          {/* Live indicator */}
          {live && (
            <span className="ml-auto flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-black tracking-wider text-[#166534]" aria-label="Live data active">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#166534] opacity-75 animate-ping-slow" aria-hidden="true" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#166534]" aria-hidden="true" />
              </span>
              <span className="live-text text-[#166534] font-black">LIVE</span>
            </span>
          )}
        </div>

        {/* Value */}
        <div className="mt-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight text-foreground">{value}</span>
            {unit && <span className="text-xs font-semibold text-muted-foreground">{unit}</span>}
          </div>
        </div>
      </div>

      {/* Footer info: Trend & Description */}
      <div className="mt-3 pt-2.5 border-t border-border/40">
        {trend && (
          <div className={cn("flex items-center gap-1 text-xs font-semibold", trendColor)}>
            <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{trend.value}</span>
            {trend.label && <span className="text-[11px] font-normal text-muted-foreground">{trend.label}</span>}
          </div>
        )}

        {description && (
          <p className="mt-1 text-[11px] text-muted-foreground line-clamp-1">{description}</p>
        )}
      </div>
    </div>
  );
}

export {
  Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent,
  StatCard,
};


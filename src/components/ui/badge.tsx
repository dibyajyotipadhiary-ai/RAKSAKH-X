import * as React from "react";
import {
  ShieldAlert, AlertTriangle, AlertCircle, Info,
  CheckCircle2, XCircle, Clock, Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { SeverityLevel } from "@/types";
import type { OperationalStatus } from "@/lib/tokens";

// ─────────────────────────────────────────────────────────────────────────────
// Base Badge — Apple Liquid Glass Architecture
// ─────────────────────────────────────────────────────────────────────────────

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold backdrop-blur-md transition-all select-none shadow-sm",
  {
    variants: {
      variant: {
        default:     "border-border/80 bg-secondary/80 text-foreground",
        outline:     "border-border-strong bg-transparent text-muted-foreground",
        primary:     "border-primary/40 bg-primary/10 text-primary shadow-primary/10",
        success:     "border-severity-low-border/80 bg-severity-low-bg text-severity-low shadow-severity-low/10",
        warning:     "border-severity-moderate-border/80 bg-severity-moderate-bg text-severity-moderate shadow-severity-moderate/10",
        destructive: "border-severity-critical-border/80 bg-severity-critical-bg text-severity-critical shadow-[0_0_12px_rgba(255,59,48,0.25)]",
        info:        "border-severity-info-border/80 bg-severity-info-bg text-severity-info",
        // Severity variants with luminous edge highlights
        critical:    "border-severity-critical-border bg-severity-critical-bg text-severity-critical shadow-[0_0_12px_rgba(255,59,48,0.25)]",
        high:        "border-severity-high-border bg-severity-high-bg text-severity-high shadow-[0_0_10px_rgba(255,149,0,0.2)]",
        moderate:    "border-severity-moderate-border bg-severity-moderate-bg text-severity-moderate",
        low:         "border-severity-low-border bg-severity-low-bg text-severity-low",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            variant === "critical"    && "bg-severity-critical animate-ping-slow",
            variant === "high"        && "bg-severity-high animate-ping-slow",
            variant === "moderate"    && "bg-severity-moderate",
            variant === "low"         && "bg-severity-low",
            variant === "info"        && "bg-severity-info",
            variant === "success"     && "bg-severity-low",
            variant === "warning"     && "bg-severity-moderate",
            variant === "destructive" && "bg-severity-critical animate-ping-slow",
            !["critical","high","moderate","low","info","success","warning","destructive"].includes(variant ?? "") && "bg-muted-foreground",
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SeverityBadge
// ─────────────────────────────────────────────────────────────────────────────

const SEVERITY_ICONS: Record<string, React.ElementType> = {
  critical: ShieldAlert,
  high: AlertTriangle,
  medium: AlertCircle,
  moderate: AlertCircle,
  warning: AlertTriangle,
  severe: ShieldAlert,
  low: Info,
  minor: Info,
  info: Info,
};

const SEVERITY_LABELS: Record<string, string> = {
  critical: "Critical",
  high: "High",
  medium: "Moderate",
  moderate: "Moderate",
  warning: "Warning",
  severe: "Severe",
  low: "Low",
  minor: "Minor",
  info: "Information",
};

const SEVERITY_VARIANT_MAP: Record<string, VariantProps<typeof badgeVariants>["variant"]> = {
  critical: "critical",
  high: "high",
  medium: "moderate",
  moderate: "moderate",
  warning: "moderate",
  severe: "critical",
  low: "low",
  minor: "low",
  info: "info",
};

interface SeverityBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  severity?: SeverityLevel | string | null;
  showIcon?: boolean;
  size?: "sm" | "md";
}

function SeverityBadge({ severity, showIcon = true, size = "md", className, ...props }: SeverityBadgeProps) {
  const normKey = (typeof severity === "string" ? severity.toLowerCase().trim() : "info") || "info";
  const Icon = SEVERITY_ICONS[normKey] || Info;
  const label = SEVERITY_LABELS[normKey] || (typeof severity === "string" ? severity : "Information");
  const variant = SEVERITY_VARIANT_MAP[normKey] || "default";

  return (
    <span
      className={cn(
        badgeVariants({ variant }),
        size === "sm" ? "px-2 py-0 text-[10px]" : "px-2.5 py-0.5 text-xs",
        className,
      )}
      role="img"
      aria-label={`Severity: ${label}`}
      {...props}
    >
      {showIcon && Icon && <Icon className={cn("shrink-0", size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3")} aria-hidden="true" />}
      {label}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ConfidenceBadge
// ─────────────────────────────────────────────────────────────────────────────

interface ConfidenceBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Confidence value 0–100 */
  value?: number | null;
  showPercent?: boolean;
}

function ConfidenceBadge({ value, showPercent = true, className, ...props }: ConfidenceBadgeProps) {
  const numVal = typeof value === "number" && !isNaN(value) ? value : 85;
  const clamped = Math.min(100, Math.max(0, numVal));
  const variant: VariantProps<typeof badgeVariants>["variant"] =
    clamped >= 80 ? "success" :
    clamped >= 50 ? "warning" :
    "destructive";
  const label =
    clamped >= 80 ? "High confidence" :
    clamped >= 50 ? "Medium confidence" :
    "Low confidence";

  return (
    <span
      className={cn(badgeVariants({ variant }), "font-mono font-bold text-[10px]", className)}
      aria-label={`${label}: ${clamped}%`}
      title={label}
      {...props}
    >
      <span>{showPercent ? `${clamped}%` : clamped}</span>
      <span className="sr-only">confidence</span>
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// StatusBadge
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_ICONS: Record<string, React.ElementType> = {
  operational: CheckCircle2,
  active: CheckCircle2,
  degraded: AlertCircle,
  offline: XCircle,
  unknown: Clock,
  maintenance: Wrench,
  pending: Clock,
  resolved: CheckCircle2,
};

const STATUS_VARIANTS: Record<string, VariantProps<typeof badgeVariants>["variant"]> = {
  operational: "success",
  active: "success",
  degraded: "warning",
  offline: "destructive",
  unknown: "outline",
  maintenance: "info",
  pending: "warning",
  resolved: "success",
};

const STATUS_LABELS: Record<string, string> = {
  operational: "Operational",
  active: "Active",
  degraded: "Degraded",
  offline: "Offline",
  unknown: "Unknown",
  maintenance: "Maintenance",
  pending: "Pending",
  resolved: "Resolved",
};

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: OperationalStatus | string | null;
  showIcon?: boolean;
}

function StatusBadge({ status, showIcon = true, className, ...props }: StatusBadgeProps) {
  const normStatus = (typeof status === "string" ? status.toLowerCase().trim() : "operational") || "operational";
  const Icon = STATUS_ICONS[normStatus] || CheckCircle2;
  const label = STATUS_LABELS[normStatus] || (typeof status === "string" ? status : "Operational");
  const variant = STATUS_VARIANTS[normStatus] || "outline";

  return (
    <span
      className={cn(badgeVariants({ variant }), className)}
      role="status"
      aria-label={`Status: ${label}`}
      {...props}
    >
      {showIcon && Icon && <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />}
      {label}
    </span>
  );
}

export {
  Badge, badgeVariants,
  SeverityBadge,
  ConfidenceBadge,
  StatusBadge,
};


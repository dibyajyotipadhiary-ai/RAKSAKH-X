/**
 * Design System Tokens — India Hazard Intelligence
 *
 * Centralised constants for spacing, typography, animation, and
 * semantic colour mappings used across all UI components.
 */

import type { SeverityLevel } from "@/types";

// ─── Spacing scale (px) ──────────────────────────────────────────────────────
export const SPACING = {
  0: "0px",
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  8: "32px",
  10: "40px",
  12: "48px",
  16: "64px",
} as const;

// ─── Typography scale ────────────────────────────────────────────────────────
export const TYPOGRAPHY = {
  display: "text-4xl font-black tracking-tight",
  h1: "text-3xl font-bold tracking-tight",
  h2: "text-2xl font-semibold",
  h3: "text-xl font-semibold",
  h4: "text-base font-semibold",
  body: "text-sm",
  bodyMd: "text-base",
  caption: "text-xs",
  mono: "font-mono text-xs",
  label: "text-xs font-medium uppercase tracking-wider",
} as const;

// ─── Animation durations ─────────────────────────────────────────────────────
export const DURATION = {
  fast:   "duration-100",
  normal: "duration-200",
  slow:   "duration-300",
} as const;

// ─── Z-index scale ───────────────────────────────────────────────────────────
export const Z = {
  base:    0,
  raised:  10,
  dropdown:20,
  sticky:  30,
  overlay: 40,
  modal:   50,
  toast:   60,
} as const;

// ─── Severity mappings ───────────────────────────────────────────────────────
export interface SeverityConfig {
  label:    string;
  icon:     string;   // Lucide icon name (resolved at call site)
  textCls:  string;
  bgCls:    string;
  borderCls:string;
  badgeCls: string;
}

export const SEVERITY_CONFIG: Record<SeverityLevel, SeverityConfig> = {
  critical: {
    label:     "Critical",
    icon:      "ShieldAlert",
    textCls:   "text-severity-critical",
    bgCls:     "bg-severity-critical-bg",
    borderCls: "border-severity-critical-border",
    badgeCls:  "bg-severity-critical-bg border-severity-critical-border text-severity-critical",
  },
  high: {
    label:     "High",
    icon:      "AlertTriangle",
    textCls:   "text-severity-high",
    bgCls:     "bg-severity-high-bg",
    borderCls: "border-severity-high-border",
    badgeCls:  "bg-severity-high-bg border-severity-high-border text-severity-high",
  },
  medium: {
    label:     "Moderate",
    icon:      "AlertCircle",
    textCls:   "text-severity-moderate",
    bgCls:     "bg-severity-moderate-bg",
    borderCls: "border-severity-moderate-border",
    badgeCls:  "bg-severity-moderate-bg border-severity-moderate-border text-severity-moderate",
  },
  low: {
    label:     "Low",
    icon:      "Info",
    textCls:   "text-severity-low",
    bgCls:     "bg-severity-low-bg",
    borderCls: "border-severity-low-border",
    badgeCls:  "bg-severity-low-bg border-severity-low-border text-severity-low",
  },
  info: {
    label:     "Information",
    icon:      "Info",
    textCls:   "text-severity-info",
    bgCls:     "bg-severity-info-bg",
    borderCls: "border-severity-info-border",
    badgeCls:  "bg-severity-info-bg border-severity-info-border text-severity-info",
  },
} as const;

// ─── Operational status mappings ─────────────────────────────────────────────
export type OperationalStatus = "operational" | "degraded" | "offline" | "unknown" | "maintenance";

export const STATUS_CONFIG: Record<OperationalStatus, { label: string; dotCls: string; textCls: string }> = {
  operational:  { label: "Operational",  dotCls: "bg-severity-low",      textCls: "text-severity-low" },
  degraded:     { label: "Degraded",     dotCls: "bg-severity-moderate",  textCls: "text-severity-moderate" },
  offline:      { label: "Offline",      dotCls: "bg-severity-critical",  textCls: "text-severity-critical" },
  unknown:      { label: "Unknown",      dotCls: "bg-muted-foreground",   textCls: "text-muted-foreground" },
  maintenance:  { label: "Maintenance",  dotCls: "bg-severity-info",      textCls: "text-severity-info" },
};

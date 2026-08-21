import * as React from "react";
import { cn } from "@/lib/utils";
import type { SeverityLevel } from "@/types";
import { SeverityBadge } from "./badge";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  description?: string;
  severity?: SeverityLevel;
  icon?: React.ReactNode;
  /** Extra content — rendered below description */
  extra?: React.ReactNode;
  isLast?: boolean;
}

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  items: TimelineItem[];
  /** Collapse items into a compact view */
  compact?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Dot colour by severity
// ─────────────────────────────────────────────────────────────────────────────

const DOT_CLS: Record<string, string> = {
  critical: "bg-severity-critical ring-severity-critical-border",
  severe:   "bg-severity-critical ring-severity-critical-border",
  high:     "bg-severity-high     ring-severity-high-border",
  medium:   "bg-severity-moderate ring-severity-moderate-border",
  moderate: "bg-severity-moderate ring-severity-moderate-border",
  warning:  "bg-severity-moderate ring-severity-moderate-border",
  low:      "bg-severity-low      ring-severity-low-border",
  minor:    "bg-severity-low      ring-severity-low-border",
  info:     "bg-severity-info     ring-severity-info-border",
};

// ─────────────────────────────────────────────────────────────────────────────
// Timeline
// ─────────────────────────────────────────────────────────────────────────────

function Timeline({ items = [], compact, className, ...props }: TimelineProps) {
  const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

  if (safeItems.length === 0) {
    return (
      <div className="py-6 text-center text-xs text-muted-foreground">
        No logged response actions.
      </div>
    );
  }

  return (
    <ol
      className={cn("relative flex flex-col", className)}
      aria-label="Event timeline"
      {...props}
    >
      {safeItems.map((item, idx) => {
        const isLast = item.isLast ?? idx === safeItems.length - 1;
        const normSev = (item.severity || "").toLowerCase().trim();
        const dotCls = normSev && DOT_CLS[normSev] ? DOT_CLS[normSev] : "bg-primary ring-primary/30";

        return (
          <li key={item.id || `timeline-item-${idx}`} className="relative flex gap-4">
            {/* Line + dot */}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-2",
                  dotCls,
                )}
                aria-hidden="true"
              >
                {item.icon ? (
                  <span className="flex h-3 w-3 items-center justify-center text-white [&_svg]:h-3 [&_svg]:w-3">
                    {item.icon}
                  </span>
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-white opacity-90" />
                )}
              </div>
              {!isLast && (
                <div className="mt-1 w-px flex-1 bg-border" aria-hidden="true" />
              )}
            </div>

            {/* Content */}
            <div className={cn("flex-1 pb-6", compact && "pb-3", isLast && "pb-0")}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <time
                  dateTime={item.time}
                  className="text-[10px] font-mono text-muted-foreground"
                >
                  {item.time}
                </time>
                {item.severity && (
                  <SeverityBadge severity={item.severity} size="sm" />
                )}
              </div>

              <p className={cn("mt-0.5 font-medium text-foreground", compact ? "text-xs" : "text-sm")}>
                {item.title}
              </p>

              {!compact && item.description && (
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              )}

              {item.extra && <div className="mt-2">{item.extra}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export { Timeline };

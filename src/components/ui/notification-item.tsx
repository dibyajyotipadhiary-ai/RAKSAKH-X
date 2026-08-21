import * as React from "react";
import {
  ShieldAlert, AlertTriangle, AlertCircle, Info, Bell,
  CheckCircle2, Clock, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import type { SeverityLevel } from "@/types";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface NotificationItemData {
  id: string;
  title: string;
  description?: string;
  severity?: SeverityLevel;
  timestamp: string;
  isRead?: boolean;
  source?: string;
  href?: string;
  /** If true, show a confirmed/resolved style */
  resolved?: boolean;
}

export interface NotificationItemProps {
  notification: NotificationItemData;
  onRead?: (id: string) => void;
  onClick?: (notification: NotificationItemData) => void;
  className?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Icon config
// ─────────────────────────────────────────────────────────────────────────────

const SEVERITY_ICONS: Record<SeverityLevel, React.ElementType> = {
  critical: ShieldAlert,
  high:     AlertTriangle,
  medium:   AlertCircle,
  low:      Info,
  info:     Bell,
};

const SEVERITY_ICON_CLS: Record<SeverityLevel, string> = {
  critical: "text-severity-critical bg-severity-critical-bg",
  high:     "text-severity-high     bg-severity-high-bg",
  medium:   "text-severity-moderate bg-severity-moderate-bg",
  low:      "text-severity-low      bg-severity-low-bg",
  info:     "text-severity-info     bg-severity-info-bg",
};

// ─────────────────────────────────────────────────────────────────────────────
// NotificationItem
// ─────────────────────────────────────────────────────────────────────────────

function NotificationItem({ notification: n, onRead, onClick, className }: NotificationItemProps) {
  const Icon = n.resolved
    ? CheckCircle2
    : n.severity
    ? SEVERITY_ICONS[n.severity]
    : Bell;

  const iconCls = n.resolved
    ? "text-severity-low bg-severity-low-bg"
    : n.severity
    ? SEVERITY_ICON_CLS[n.severity]
    : "text-muted-foreground bg-muted";

  function handleClick() {
    if (!n.isRead) onRead?.(n.id);
    onClick?.(n);
  }

  return (
    <div
      role={onClick ? "button" : "article"}
      tabIndex={onClick ? 0 : undefined}
      onClick={handleClick}
      onKeyDown={(e) => { if (onClick && (e.key === "Enter" || e.key === " ")) handleClick(); }}
      aria-label={`${n.title}${n.isRead ? "" : " (unread)"}`}
      className={cn(
        "relative flex items-start gap-3 rounded-lg p-3 transition-colors duration-100",
        onClick && "cursor-pointer hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        !n.isRead && "bg-primary/4",
        className,
      )}
    >
      {/* Unread dot */}
      {!n.isRead && (
        <span
          className="absolute left-1.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-primary"
          aria-label="Unread"
        />
      )}

      {/* Icon */}
      <div className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", iconCls)}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>

      {/* Body */}
      <div className="flex-1 min-w-0">
        <p className={cn("text-sm leading-snug text-foreground", !n.isRead && "font-semibold")}>
          {n.title}
        </p>
        {n.description && (
          <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {n.description}
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
          <time className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Clock className="h-2.5 w-2.5" aria-hidden="true" />
            {formatRelativeTime(n.timestamp)}
          </time>
          {n.source && (
            <span className="text-[10px] text-muted-foreground">{n.source}</span>
          )}
        </div>
      </div>

      {/* Arrow */}
      {onClick && (
        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/40" aria-hidden="true" />
      )}
    </div>
  );
}

export { NotificationItem };

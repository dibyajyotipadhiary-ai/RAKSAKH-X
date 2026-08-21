import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// FilterChip
// ─────────────────────────────────────────────────────────────────────────────

export interface FilterChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  count?: number;
  active?: boolean;
  onRemove?: () => void;
  color?: "default" | "critical" | "high" | "moderate" | "low" | "info";
}

const CHIP_COLORS: Record<NonNullable<FilterChipProps["color"]>, { active: string; default: string }> = {
  default:  { active: "border-primary/40 bg-primary/10 text-primary",                         default: "border-border bg-muted/40 text-muted-foreground hover:border-border-strong hover:text-foreground" },
  critical: { active: "border-severity-critical-border bg-severity-critical-bg text-severity-critical", default: "border-border bg-muted/40 text-muted-foreground hover:border-severity-critical-border" },
  high:     { active: "border-severity-high-border bg-severity-high-bg text-severity-high",             default: "border-border bg-muted/40 text-muted-foreground hover:border-severity-high-border" },
  moderate: { active: "border-severity-moderate-border bg-severity-moderate-bg text-severity-moderate", default: "border-border bg-muted/40 text-muted-foreground hover:border-severity-moderate-border" },
  low:      { active: "border-severity-low-border bg-severity-low-bg text-severity-low",               default: "border-border bg-muted/40 text-muted-foreground hover:border-severity-low-border" },
  info:     { active: "border-severity-info-border bg-severity-info-bg text-severity-info",             default: "border-border bg-muted/40 text-muted-foreground hover:border-severity-info-border" },
};

function FilterChip({
  label, count, active, onRemove, color = "default", className, ...props
}: FilterChipProps) {
  const cls = active ? CHIP_COLORS[color].active : CHIP_COLORS[color].default;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={active}
      aria-label={`Filter: ${label}${count !== undefined ? ` (${count})` : ""}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1",
        "text-xs font-medium transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        cls,
        className,
      )}
      {...props}
    >
      {label}
      {count !== undefined && (
        <span className={cn("rounded-full px-1 py-0.5 text-[10px] font-bold tabular-nums", active ? "bg-current/20" : "bg-muted")}>
          {count}
        </span>
      )}
      {active && onRemove && (
        <span
          role="button"
          tabIndex={0}
          aria-label={`Remove ${label} filter`}
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); onRemove(); } }}
          className="ml-0.5 rounded-full p-0.5 hover:bg-current/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current"
        >
          <X className="h-2.5 w-2.5" aria-hidden="true" />
        </span>
      )}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FilterBar
// ─────────────────────────────────────────────────────────────────────────────

export interface FilterBarProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Show "Clear all" button when any filter is active */
  onClearAll?: () => void;
  hasActiveFilters?: boolean;
  label?: string;
}

function FilterBar({ children, onClearAll, hasActiveFilters, label, className, ...props }: FilterBarProps) {
  return (
    <div
      role="group"
      aria-label={label ?? "Filters"}
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      {children}
      {hasActiveFilters && onClearAll && (
        <button
          type="button"
          onClick={onClearAll}
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium",
            "text-muted-foreground hover:text-foreground transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
          aria-label="Clear all active filters"
        >
          <X className="h-3 w-3" aria-hidden="true" />
          Clear all
        </button>
      )}
    </div>
  );
}

export { FilterBar, FilterChip };

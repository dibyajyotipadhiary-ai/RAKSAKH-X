import type { SeverityLevel, HazardType } from "@/types";

/**
 * Map a severity level to a Tailwind CSS colour class.
 */
export function severityToColor(severity: SeverityLevel): string {
  const map: Record<SeverityLevel, string> = {
    critical: "text-red-400",
    high: "text-orange-400",
    medium: "text-yellow-400",
    low: "text-green-400",
    info: "text-sky-400",
  };
  return map[severity];
}

/**
 * Map a severity level to a Tailwind bg class.
 */
export function severityToBg(severity: SeverityLevel): string {
  const map: Record<SeverityLevel, string> = {
    critical: "bg-red-500/15 border-red-500/30",
    high: "bg-orange-500/15 border-orange-500/30",
    medium: "bg-yellow-500/15 border-yellow-500/30",
    low: "bg-green-500/15 border-green-500/30",
    info: "bg-sky-500/15 border-sky-500/30",
  };
  return map[severity];
}

/**
 * Return a human-readable label for a severity level.
 */
export function severityLabel(severity: SeverityLevel): string {
  const map: Record<SeverityLevel, string> = {
    critical: "Critical",
    high: "High",
    medium: "Medium",
    low: "Low",
    info: "Info",
  };
  return map[severity];
}

/**
 * Return a human-readable label for a hazard type.
 */
export function hazardTypeLabel(type: HazardType): string {
  const map: Record<HazardType, string> = {
    cyclone: "Cyclone",
    flood: "Flood",
    earthquake: "Earthquake",
    landslide: "Landslide",
    heatwave: "Heatwave",
    fire: "Forest Fire",
    drought: "Drought",
    tsunami: "Tsunami",
    industrial: "Industrial Accident",
    biological: "Biological Hazard",
    chemical: "Chemical Hazard",
    other: "Other",
  };
  return map[type];
}

/**
 * Truncate a string to a maximum character count.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 3)}...`;
}

/**
 * Format large numbers with Indian number system (lakhs/crores).
 */
export function formatIndianNumber(num: number): string {
  if (num >= 1_00_00_000) return `${(num / 1_00_00_000).toFixed(1)} Cr`;
  if (num >= 1_00_000) return `${(num / 1_00_000).toFixed(1)} L`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

/**
 * Group an array by a key selector.
 */
export function groupBy<T>(
  arr: T[],
  keyFn: (item: T) => string,
): Record<string, T[]> {
  return arr.reduce<Record<string, T[]>>((acc, item) => {
    const key = keyFn(item);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
}

/**
 * Dynamically formats an ISO timestamp or date into relative time ("just now", "2 min ago", etc.).
 */
export function formatTimeAgo(dateInput?: string | number | Date | null): string {
  if (!dateInput) return "just now";
  const date = typeof dateInput === "string" || typeof dateInput === "number" ? new Date(dateInput) : dateInput;
  const timeMs = date.getTime();
  if (isNaN(timeMs)) return "just now";

  const now = Date.now();
  const diffSec = Math.floor((now - timeMs) / 1000);

  if (diffSec < 0 || diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  try {
    return date.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "Recently";
  }
}

export type FreshnessStatus = "LIVE" | "DELAYED" | "STALE" | "UNAVAILABLE";

export interface FreshnessInfo {
  status: FreshnessStatus;
  label: string;
  badgeClass: string;
  color: string;
}

/**
 * Determines real-time data freshness status based on event timestamp.
 */
export function getDataFreshness(
  dateInput?: string | number | Date | null,
  isSourceAvailable: boolean = true
): FreshnessInfo {
  if (!isSourceAvailable || !dateInput) {
    return {
      status: "UNAVAILABLE",
      label: "UNAVAILABLE",
      badgeClass: "bg-zinc-500/20 text-zinc-400 border-zinc-500/40",
      color: "#94a3b8",
    };
  }

  const date = typeof dateInput === "string" || typeof dateInput === "number" ? new Date(dateInput) : dateInput;
  const timeMs = date.getTime();
  if (isNaN(timeMs)) {
    return {
      status: "UNAVAILABLE",
      label: "UNAVAILABLE",
      badgeClass: "bg-zinc-500/20 text-zinc-400 border-zinc-500/40",
      color: "#94a3b8",
    };
  }

  const now = Date.now();
  const diffMin = Math.floor((now - timeMs) / (1000 * 60));

  if (diffMin <= 30) {
    return {
      status: "LIVE",
      label: "LIVE",
      badgeClass: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
      color: "#22c55e",
    };
  } else if (diffMin <= 360) {
    return {
      status: "DELAYED",
      label: "DELAYED",
      badgeClass: "bg-amber-500/20 text-amber-400 border-amber-500/40",
      color: "#f59e0b",
    };
  } else {
    return {
      status: "STALE",
      label: "STALE",
      badgeClass: "bg-red-500/20 text-red-400 border-red-500/40",
      color: "#ef4444",
    };
  }
}


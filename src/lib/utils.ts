import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility to merge Tailwind CSS class names safely.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format a date string to a human-readable locale string (IST).
 */
export function formatDate(
  date?: string | Date | number | null,
  options: Intl.DateTimeFormatOptions = {},
): string {
  if (!date) return "Recently";
  const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "Recently";
  try {
    return d.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      ...options,
    });
  } catch {
    return d.toISOString().replace("T", " ").slice(0, 19);
  }
}

/**
 * Format a relative time string (e.g. "2 hours ago").
 */
export function formatRelativeTime(date?: string | Date | number | null): string {
  if (!date) return "just now";
  const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "just now";
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  if (isNaN(diffMs)) return "just now";
  const diffSec = Math.round(diffMs / 1000);
  if (diffSec < 0 || diffSec < 60) return "just now";
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.round(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.round(diffHour / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatDate(d, { day: "2-digit", month: "short", year: "numeric" });
}

/**
 * Capitalise the first letter of a string.
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Sleep for a given number of milliseconds.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

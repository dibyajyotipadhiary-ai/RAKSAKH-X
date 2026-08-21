import type { SeverityLevel } from "@/types";

export type AuthorityActionType =
  | "confirm_report"
  | "reject_report"
  | "modify_alert"
  | "escalate_alert"
  | "resolve_alert"
  | "expire_alert"
  | "merge_alerts";

export interface AuditLogEntry {
  id: string;
  targetId: string; // Alert # or Report #
  targetType: "Alert" | "Report";
  action: AuthorityActionType;
  actionLabel: string;
  performedBy: string; // e.g. "Officer A. Sharma (NDMA EOC)"
  createdBy: string;   // e.g. "IMD Detection Engine"
  timestamp: string;
  reason: string;
  previousState?: string;
  newState?: string;
}

export interface SystemAnomaly {
  id: string;
  source: string;
  type: "sensor_drift" | "feed_disconnect" | "latency_spike" | "duplicate_burst";
  description: string;
  severity: SeverityLevel;
  timestamp: string;
  status: "active" | "investigating" | "resolved";
}

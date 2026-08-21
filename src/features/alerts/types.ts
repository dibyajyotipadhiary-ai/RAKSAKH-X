import type { SeverityLevel, HazardType } from "@/types";

export type AlertManagementStatus =
  | "new"
  | "active"
  | "updated"
  | "escalated"
  | "resolved"
  | "expired";

export interface ConfidenceBreakdown {
  weather: number;      // e.g. 27%
  river: number;        // e.g. 31%
  satellite: number;    // e.g. 19%
  sensors: number;      // e.g. 12%
  crowdsourcing: number;// e.g. 11%
}

export interface RoleActions {
  citizen: string[];
  responder: string[];
  hospital: string[];
  authority: string[];
}

export interface EvidenceSourceItem {
  id: string;
  sourceName: string;
  sourceType: "IMD Radar" | "CWC Telemetry" | "ISRO Satellite" | "NCS Sensor" | "Crowd Signal" | "FIRMS Fire";
  timestamp: string;
  confidenceContribution: number;
  snippet: string;
  status: "verified" | "pending" | "corroborated";
}

export interface AlertHistoryItem {
  id: string;
  timestamp: string;
  action: string;
  performedBy: string;
  previousStatus?: AlertManagementStatus;
  newStatus: AlertManagementStatus;
  notes?: string;
}

export interface AffectedInfraItem {
  id: string;
  name: string;
  type: string;
  status: "operational" | "degraded" | "offline";
  distanceKm: number;
}

export interface DetailedAlert {
  id: string;
  title: string;
  hazardType: HazardType;
  severity: SeverityLevel;
  status: AlertManagementStatus;
  confidenceScore: number; // 0-100
  confidenceBreakdown: ConfidenceBreakdown;
  state: string;
  district: string;
  subdivision?: string;
  issuedBy: string;
  issuedAt: string;
  updatedAt: string;
  expiresAt: string;
  affectedPopulation: string;
  affectedPopulationRaw: number;
  vulnerablePopulation: {
    elderly: string;
    children: string;
    livestock: string;
  };
  affectedRadiusKm: number;
  coordinates: { lat: number; lng: number };
  evidenceCount: number;
  summary: string;
  primaryRecommendedAction: string;
  roleActions: RoleActions;
  evidenceSources: EvidenceSourceItem[];
  evidenceTimeline: { time: string; event: string; severity?: SeverityLevel }[];
  affectedInfrastructure: AffectedInfraItem[];
  history: AlertHistoryItem[];
  mergedFromIds?: string[];
  source?: string;
  sourceEventId?: string;
  sourceUrl?: string;
  sourceUpdatedAt?: string;
  ingestedAt?: string;
}


import type { SeverityLevel } from "@/types";

export type CrowdReportStatus =
  | "pending"
  | "under_review"
  | "verified"
  | "rejected"
  | "expired";

export type CrowdReportCategory =
  | "flood"
  | "fire"
  | "earthquake"
  | "road_blockage"
  | "building_damage"
  | "bridge_damage"
  | "landslide"
  | "cyclone_damage"
  | "power_failure"
  | "other";

export interface CrowdReportMedia {
  id: string;
  type: "image" | "video";
  url: string;
  caption?: string;
}

export interface CrowdReportItem {
  id: string;
  title: string;
  category: CrowdReportCategory;
  hazardTypeDisplay?: string;
  severity: SeverityLevel;
  status: CrowdReportStatus;
  location: string;
  district: string;
  state: string;
  coordinates: { lat: number; lng: number };
  description: string;
  affectedInfo?: string;
  condition?: string;
  reportType?: string;
  reporterName: string;
  reporterRole: string;
  reporterReliabilityPct: number; // 0-100
  confidenceScore: number;       // 0-100
  timestamp: string;
  upvotes: number;
  media: CrowdReportMedia[];
}

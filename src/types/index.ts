// ─────────────────────────────────────────────────────────────────────────────
// Global TypeScript Types – India Hazard Intelligence Platform
// ─────────────────────────────────────────────────────────────────────────────

// ── Severity / Risk Levels ───────────────────────────────────────────────────

export type SeverityLevel = "critical" | "high" | "medium" | "low" | "info";

export type AlertStatus = "active" | "acknowledged" | "resolved" | "expired";

export type HazardType =
  | "cyclone"
  | "flood"
  | "earthquake"
  | "landslide"
  | "heatwave"
  | "fire"
  | "drought"
  | "tsunami"
  | "industrial"
  | "biological"
  | "chemical"
  | "other";

// ── Geographical ─────────────────────────────────────────────────────────────

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface GeoLocation {
  coordinates: Coordinates;
  district?: string;
  state: string;
  country: string;
}

export interface IndianState {
  code: string;
  name: string;
  capital: string;
  region: "north" | "south" | "east" | "west" | "northeast" | "central";
}

// ── Alerts ───────────────────────────────────────────────────────────────────

export interface Alert {
  id: string;
  title: string;
  description: string;
  severity: SeverityLevel;
  hazardType: HazardType;
  status: AlertStatus;
  location: GeoLocation;
  issuedAt: string;
  updatedAt: string;
  expiresAt?: string;
  source: string;
  affectedPopulation?: number;
  evacuationRequired: boolean;
  instructions?: string[];
}

// ── Weather ──────────────────────────────────────────────────────────────────

export interface WeatherData {
  location: GeoLocation;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  pressure: number;
  visibility: number;
  uvIndex: number;
  condition: string;
  icon: string;
  observedAt: string;
}

// ── River / Flood ─────────────────────────────────────────────────────────────

export type RiverFloodStatus = "normal" | "watch" | "warning" | "danger" | "extreme";

export interface RiverStation {
  id: string;
  name: string;
  river: string;
  location: GeoLocation;
  currentLevel: number;
  dangerLevel: number;
  warningLevel: number;
  normalLevel: number;
  status: RiverFloodStatus;
  trend: "rising" | "falling" | "steady";
  observedAt: string;
}

// ── Seismic ──────────────────────────────────────────────────────────────────

export interface EarthquakeEvent {
  id: string;
  magnitude: number;
  depth: number;
  location: GeoLocation;
  description: string;
  occurredAt: string;
  tsunamiRisk: boolean;
  source: string;
}

// ── Fires ────────────────────────────────────────────────────────────────────

export interface FireHotspot {
  id: string;
  coordinates: Coordinates;
  confidence: "low" | "medium" | "high";
  brightness: number;
  frp: number;
  landcover: string;
  detectedAt: string;
  satellite: string;
}

// ── Infrastructure ───────────────────────────────────────────────────────────

export type InfrastructureStatus = "operational" | "degraded" | "offline" | "unknown";

export interface InfrastructureAsset {
  id: string;
  name: string;
  type: "hospital" | "shelter" | "dam" | "power" | "transport" | "telecom";
  location: GeoLocation;
  status: InfrastructureStatus;
  capacity?: number;
  currentOccupancy?: number;
  contactNumber?: string;
  lastUpdated: string;
}

// ── Crowd Reports ────────────────────────────────────────────────────────────

export type ReportVerificationStatus =
  | "pending"
  | "verified"
  | "rejected"
  | "under_review";

export interface CrowdReport {
  id: string;
  title: string;
  description: string;
  hazardType: HazardType;
  severity: SeverityLevel;
  location: GeoLocation;
  coordinates: Coordinates;
  media?: string[];
  reportedAt: string;
  verificationStatus: ReportVerificationStatus;
  upvotes: number;
}

// ── Analytics ────────────────────────────────────────────────────────────────

export interface TimeSeriesPoint {
  timestamp: string;
  value: number;
  label?: string;
}

export interface AnalyticsSummary {
  totalAlerts: number;
  activeAlerts: number;
  resolvedToday: number;
  affectedStates: number;
  affectedPopulation: number;
  alertsByType: Record<HazardType, number>;
  alertsBySeverity: Record<SeverityLevel, number>;
}

// ── Pagination ───────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// ── API ──────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface ApiError {
  success: false;
  error: string;
  code: string;
  details?: Record<string, string[]>;
  timestamp: string;
}

// ── User / Auth ───────────────────────────────────────────────────────────────

export type UserRole = "admin" | "analyst" | "field_officer" | "authority" | "public";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  state?: string;
  district?: string;
  organisation?: string;
  phone?: string;
  joinedAt: string;
  lastActiveAt: string;
}

// ── UI State ─────────────────────────────────────────────────────────────────

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: number;
  children?: NavItem[];
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export type ThemeMode = "dark" | "light" | "system";

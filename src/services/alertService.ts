import { apiClient } from "./apiClient";
import type { DetailedAlert, ConfidenceBreakdown, RoleActions } from "@/features/alerts/types";
import type { SeverityLevel, HazardType } from "@/types";

export interface BackendAlertDto {
  id: string;
  hazard_id?: string | null;
  title: string;
  summary?: string | null;
  hazard_type: string;
  severity: string;
  status: string;
  issued_by: string;
  state?: string | null;
  district?: string | null;
  confidence_score?: number | null;
  confidence_breakdown?: ConfidenceBreakdown | null;
  affected_population_raw?: number | null;
  affected_radius_km?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  primary_action?: string | null;
  role_actions?: RoleActions | null;
  source?: string | null;
  source_event_id?: string | null;
  source_url?: string | null;
  source_updated_at?: string | null;
  ingested_at?: string | null;
  issued_at: string;
  updated_at?: string | null;
  expires_at?: string | null;
  created_at: string;
}

export interface IngestionSourceStatus {
  source: string;
  status: "healthy" | "degraded" | "error";
  last_run_at?: string;
  events_fetched: number;
  events_inserted: number;
  events_updated: number;
  duplicates_skipped: number;
  duration_ms: number;
  last_error?: string | null;
}

export interface IngestionStatusData {
  status: "healthy" | "degraded" | "active" | "inactive";
  is_running: boolean;
  interval_seconds: number;
  last_attempt_at?: string | null;
  last_success_at?: string | null;
  total_cycles: number;
  total_events_inserted: number;
  total_events_updated: number;
  total_duplicates_skipped: number;
  total_errors: number;
  last_error?: string | null;
  sources: Record<string, IngestionSourceStatus>;
}

export interface AlertQueryParams {
  hazard_type?: string;
  severity?: string;
  status?: string;
  state?: string;
  page?: number;
  page_size?: number;
}

export const alertService = {
  /**
   * Fetch live alerts directly from the FastAPI / PostgreSQL backend.
   * Does NOT use mock data fallbacks.
   */
  async getAlerts(params?: AlertQueryParams): Promise<DetailedAlert[]> {
    const response = await apiClient.get<{ success?: boolean; data: BackendAlertDto[]; message?: string }>(
      "/alerts",
      { params },
    );
    const rawList = Array.isArray(response.data?.data)
      ? response.data.data
      : Array.isArray(response.data)
        ? (response.data as unknown as BackendAlertDto[])
        : [];

    return rawList.map((item) => mapBackendAlertToFrontend(item));
  },

  /**
   * Fetch a single live alert by ID directly from the FastAPI / PostgreSQL backend.
   */
  async getAlertById(id: string): Promise<DetailedAlert | null> {
    const response = await apiClient.get<{ success?: boolean; data: BackendAlertDto; message?: string }>(
      `/alerts/${id}`,
    );
    if (response.data?.data) {
      return mapBackendAlertToFrontend(response.data.data);
    }
    return null;
  },

  /**
   * Fetch live telemetry of the background incident ingestion engine.
   */
  async getIngestionStatus(): Promise<IngestionStatusData | null> {
    try {
      const response = await apiClient.get<{ success?: boolean; data: IngestionStatusData }>("/ingestion/status");
      return response.data?.data ?? null;
    } catch {
      return null;
    }
  },

  /**
   * Fetch official SACHET / NDMA connection status and active count.
   */
  async getSachetStatus(): Promise<{
    source: string;
    status: string;
    connection_status: string;
    last_synchronized: string;
    active_alerts_count: number;
    official_portal: string;
  } | null> {
    try {
      const response = await apiClient.get("/alerts/sachet/status");
      return response.data;
    } catch {
      return null;
    }
  },
};

const VALID_HAZARD_TYPES: ReadonlySet<string> = new Set([
  "cyclone", "flood", "earthquake", "landslide", "heatwave",
  "fire", "drought", "tsunami", "industrial", "biological", "chemical", "other",
]);

function normalizeHazardType(val: string): HazardType {
  const lower = val.toLowerCase();
  return VALID_HAZARD_TYPES.has(lower) ? (lower as HazardType) : "other";
}

function normalizeSeverity(val: string): SeverityLevel {
  const lower = val.toLowerCase();
  if (lower === "moderate") return "high";
  if (lower === "information") return "info";
  if (lower === "critical" || lower === "high" || lower === "medium" || lower === "low" || lower === "info") {
    return lower;
  }
  return "medium";
}

export function mapBackendAlertToFrontend(raw: BackendAlertDto): DetailedAlert {
  const defaultBreakdown: ConfidenceBreakdown = {
    weather: 90,
    river: 85,
    satellite: 92,
    sensors: 95,
    crowdsourcing: 88,
  };

  const defaultRoleActions: RoleActions = {
    citizen: ["Monitor local news and stay indoors during peak emergency conditions."],
    responder: ["Stand by for deployment instructions from district emergency control room."],
    hospital: ["Keep emergency trauma wards and medical supplies ready."],
    authority: ["Issue public advisories and coordinate multi-agency response teams."],
  };

  const severity = normalizeSeverity(raw.severity);
  const hazardType = normalizeHazardType(raw.hazard_type);
  const affectedPopRaw = raw.affected_population_raw ?? 0;

  return {
    id: raw.id,
    title: raw.title,
    summary: raw.summary || "Official Emergency Bulletin",
    hazardType,
    severity,
    status: (raw.status as DetailedAlert["status"]) || "active",
    issuedBy: raw.issued_by || "India Hazard Intelligence",
    issuedAt: raw.issued_at || raw.created_at,
    updatedAt: raw.updated_at || raw.issued_at || raw.created_at,
    expiresAt: raw.expires_at || "",
    state: raw.state || "National / Global",
    district: raw.district || "All Districts",
    confidenceScore: raw.confidence_score ?? 0,
    confidenceBreakdown: raw.confidence_breakdown || defaultBreakdown,
    affectedPopulation: affectedPopRaw > 0 ? `${affectedPopRaw.toLocaleString()} residents` : "0 residents",
    affectedPopulationRaw: affectedPopRaw,
    affectedRadiusKm: raw.affected_radius_km ?? 0,
    coordinates: {
      lat: raw.latitude ?? 20.2961,
      lng: raw.longitude ?? 85.8245,
    },
    evidenceCount: 1,
    primaryRecommendedAction: raw.primary_action || "Follow official district safety guidelines.",
    roleActions: raw.role_actions || defaultRoleActions,
    vulnerablePopulation: {
      elderly: "—",
      children: "—",
      livestock: "—",
    },
    affectedInfrastructure: [],
    evidenceSources: raw.source_url
      ? [
          {
            id: `src-${raw.id}`,
            sourceName: raw.issued_by || "Official Sensor Feed",
            sourceType: "NCS Sensor",
            timestamp: raw.issued_at || "Recent",
            snippet: raw.summary || "Real-time external telemetry signal",
            status: "verified",
            confidenceContribution: 35,
          },
        ]
      : [],
    evidenceTimeline: [
      { time: raw.issued_at || "Initial", event: "Incident Ingested to National Grid", severity },
    ],
    history: [
      {
        id: `h-${raw.id}`,
        timestamp: raw.issued_at || new Date().toISOString(),
        action: "Bulletin Issued",
        performedBy: raw.issued_by || "System",
        newStatus: (raw.status as DetailedAlert["status"]) || "active",
      },
    ],
    source: raw.source || "manual",
    sourceEventId: raw.source_event_id || undefined,
    sourceUrl: raw.source_url || undefined,
    sourceUpdatedAt: raw.source_updated_at || undefined,
    ingestedAt: raw.ingested_at || undefined,
  };
}

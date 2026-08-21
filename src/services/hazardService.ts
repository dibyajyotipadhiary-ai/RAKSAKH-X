/**
 * hazardService.ts
 *
 * Architecture: React → FastAPI → PostgreSQL / PostGIS
 *
 * Provides full CRUD operations and PostGIS geographic queries for hazards:
 * - getAllHazards(filters?)
 * - getHazardById(id)
 * - getHazardsNear(lat, lng, radiusKm)
 * - createHazard(payload)
 * - updateHazard(id, patch)
 * - deleteHazard(id)
 *
 * Maps FastAPI backend HazardResponse into DetailedAlert format with robust
 * handling for null/malformed coordinates, error boundaries, and empty states.
 */
import { apiClient } from "@/services/apiClient";
import type { DetailedAlert, AlertManagementStatus } from "@/features/alerts/types";
import type { SeverityLevel, HazardType } from "@/types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface HazardCreatePayload {
  type: HazardType;
  title: string;
  description?: string;
  severity: SeverityLevel;
  confidence?: number;
  status?: AlertManagementStatus;
  latitude?: number;
  longitude?: number;
  affected_area_km2?: number;
  estimated_population?: number;
  expires_at?: string;
}

export interface HazardUpdatePayload {
  title?: string;
  description?: string;
  severity?: SeverityLevel;
  confidence?: number;
  status?: AlertManagementStatus;
  latitude?: number;
  longitude?: number;
  affected_area_km2?: number;
  estimated_population?: number;
  expires_at?: string;
  resolved_at?: string;
}

export interface HazardFilterParams {
  type?: string;
  severity?: string;
  status?: string;
  state?: string;
  min_confidence?: number;
  lat?: number;
  lng?: number;
  radius_km?: number;
  page?: number;
  page_size?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Map FastAPI HazardResponse → DetailedAlert (used across UI)
// ─────────────────────────────────────────────────────────────────────────────

function mapApiHazard(hazard: any): DetailedAlert {
  if (!hazard) {
    throw new Error("Invalid hazard data payload received from API");
  }

  const confidence = typeof hazard.confidence === "number"
    ? hazard.confidence
    : Number(hazard.confidence ?? 0) || 0;

  const population = typeof hazard.estimated_population === "number"
    ? hazard.estimated_population
    : Number(hazard.estimated_population ?? 0) || 0;

  const issuedAt =
    hazard.detected_at ??
    hazard.created_at ??
    new Date().toISOString();

  const updatedAt = hazard.updated_at ?? issuedAt;

  const expiresAt =
    hazard.expires_at ??
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const status = (hazard.status as AlertManagementStatus) || "active";
  const severity = (hazard.severity as SeverityLevel) || "medium";
  const hazardType = (hazard.type as HazardType) || "other";

  // Sanitize coordinates (handling null, undefined, NaN, out of bounds)
  const rawLat = Number(hazard.latitude);
  const rawLng = Number(hazard.longitude);
  const validLat = !isNaN(rawLat) && rawLat >= -90 && rawLat <= 90 ? rawLat : 0;
  const validLng = !isNaN(rawLng) && rawLng >= -180 && rawLng <= 180 ? rawLng : 0;

  // Extract location label
  const locationStr = typeof hazard.location === "string" ? hazard.location : "";

  return {
    id: hazard.id ?? "",
    title: hazard.title ?? "Hazard Alert",

    hazardType,
    severity,
    status,

    confidenceScore: confidence,

    confidenceBreakdown: {
      weather: confidence,
      river: 0,
      satellite: 0,
      sensors: 0,
      crowdsourcing: 0,
    },

    state: locationStr,
    district: "",

    issuedBy: "India Hazard Intelligence",

    issuedAt,
    updatedAt,
    expiresAt,

    affectedPopulation: population > 0 ? population.toLocaleString("en-IN") : "Unknown",
    affectedPopulationRaw: population,

    vulnerablePopulation: {
      elderly: "N/A",
      children: "N/A",
      livestock: "N/A",
    },

    affectedRadiusKm: hazard.affected_area_km2 && !isNaN(Number(hazard.affected_area_km2))
      ? Math.round(Math.sqrt(Number(hazard.affected_area_km2) / Math.PI) * 10) / 10
      : 0,

    coordinates: {
      lat: validLat,
      lng: validLng,
    },

    evidenceCount: 0,

    summary: hazard.description ?? "Active hazard event recorded in National Hazard Grid.",

    primaryRecommendedAction:
      "Follow official emergency instructions and monitor hazard updates.",

    roleActions: {
      citizen: [
        "Monitor official alerts",
        "Follow local safety instructions",
      ],
      responder: [],
      hospital: [],
      authority: [],
    },

    evidenceSources: [],

    evidenceTimeline: [
      {
        time: issuedAt,
        event: "Hazard detected & registered in Grid",
        severity,
      },
    ],

    affectedInfrastructure: [],

    history: [],
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Hazard Service Definition
// ─────────────────────────────────────────────────────────────────────────────

export const hazardService = {
  /**
   * Fetch all hazards with optional query filters.
   */
  async getAllHazards(filters?: HazardFilterParams): Promise<DetailedAlert[]> {
    const params: Record<string, any> = {
      page_size: 200,
      ...filters,
    };

    const response = await apiClient.get<ApiResponse<any[]>>("/hazards", {
      params,
    });

    const items = response.data.data ?? [];
    return items.map(mapApiHazard);
  },

  /**
   * Fetch a single hazard by UUID.
   */
  async getHazardById(id: string): Promise<DetailedAlert | null> {
    if (!id || typeof id !== "string") {
      return null;
    }

    try {
      const response = await apiClient.get<ApiResponse<any>>(`/hazards/${id}`);
      if (!response.data?.data) {
        return null;
      }
      return mapApiHazard(response.data.data);
    } catch (error: any) {
      console.warn(`Hazard ${id} not found in database or API error:`, error?.message);
      return null;
    }
  },

  /**
   * Geographic radius search using PostGIS.
   */
  async getHazardsNear(
    lat: number,
    lng: number,
    radiusKm: number
  ): Promise<DetailedAlert[]> {
    if (isNaN(lat) || isNaN(lng) || isNaN(radiusKm) || radiusKm <= 0) {
      return [];
    }

    const response = await apiClient.get<ApiResponse<any[]>>("/hazards", {
      params: { lat, lng, radius_km: radiusKm, page_size: 100 },
    });

    const items = response.data.data ?? [];
    return items.map(mapApiHazard);
  },

  /**
   * Create a new hazard record.
   */
  async createHazard(payload: HazardCreatePayload): Promise<DetailedAlert> {
    const response = await apiClient.post<ApiResponse<any>>("/hazards", payload);
    return mapApiHazard(response.data.data);
  },

  /**
   * Partially update an existing hazard.
   */
  async updateHazard(id: string, payload: HazardUpdatePayload): Promise<DetailedAlert> {
    const response = await apiClient.patch<ApiResponse<any>>(`/hazards/${id}`, payload);
    return mapApiHazard(response.data.data);
  },

  /**
   * Delete a hazard by ID.
   */
  async deleteHazard(id: string): Promise<boolean> {
    await apiClient.delete(`/hazards/${id}`);
    return true;
  },
};
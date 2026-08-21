/**
 * src/services/floodHistoryService.ts — API client for Flood History, Photo Evidence & Analytics.
 */
import { apiClient } from "./apiClient";
import type { SeverityLevel } from "@/types";

export interface HistoricalFloodEvent {
  id: string;
  event_name: string;
  event_type: string;
  country: string;
  state: string;
  district: string;
  city?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  location_precision: "Exact" | "Locality" | "District level" | "Riparian Basin";
  event_date: string;
  end_date?: string | null;
  duration_days?: number | null;
  severity: SeverityLevel;
  cause: string;
  description: string;
  affected_population?: number | null;
  rainfall_mm?: number | null;
  rainfall_details?: string | null;
  river_name?: string | null;
  river_level_m?: number | null;
  river_gauge_details?: string | null;
  infrastructure_impact?: string | null;
  evacuation_details?: string | null;
  government_response?: string | null;
  source: string;
  source_url?: string | null;
  image_url?: string | null;
  image_credit?: string | null;
  verification_status: "VERIFIED" | "PARTIALLY VERIFIED" | "UNVERIFIED";
  confidence_score: number;
  created_at: string;
  updated_at: string;
}

export interface FloodEvidencePhoto {
  id: string;
  photo_url: string;
  title: string;
  city?: string | null;
  district: string;
  state: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  location_precision: "Exact" | "Locality" | "District level" | "Riparian Basin";
  date_formatted: string;
  event_year: number;
  what_happened: string;
  cause_mechanism: string;
  flood_type: string;
  severity: SeverityLevel;
  source_name: string;
  verification_status: "VERIFIED" | "PARTIALLY VERIFIED" | "UNVERIFIED";
  source_url?: string | null;
  image_credit?: string | null;
  confidence_level: string;
  rainfall_info?: string | null;
  river_info?: string | null;
  impact_summary?: string | null;
  timeline_steps: Array<{ phase: string; detail: string }>;
}

export interface StateFloodRiskItem {
  state: string;
  total_events: number;
  critical_events: number;
  high_events: number;
  moderate_events: number;
  affected_districts: string[];
  total_affected_population: number;
  primary_causes: string[];
}

export interface FloodAnalyticsData {
  total_historical_events: number;
  total_verified_photos: number;
  total_states_analyzed: number;
  total_affected_population_recorded: number;
  yearly_trend: Array<{ year: string; events: number; affected_millions: number }>;
  monthly_seasonality: Array<{ month: string; eventCount: number; peakRisk: string }>;
  state_breakdown: StateFloodRiskItem[];
  severity_distribution: Record<string, number>;
  cause_distribution: Record<string, number>;
  flood_type_distribution: Record<string, number>;
  rainfall_correlation_points: Array<{
    eventName: string;
    state: string;
    rainfallMm: number;
    affectedThousands: number;
    severity: string;
  }>;
  river_discharge_correlation_points: Array<{
    riverName: string;
    state: string;
    waterLevelM: number;
    durationDays: number;
    severity: string;
  }>;
  infrastructure_impact_summary: Record<string, number>;
  last_updated: string;
  provenance_source: string;
}

export interface FloodEventFilters {
  country?: string;
  state?: string;
  district?: string;
  city?: string;
  severity?: string;
  event_type?: string;
  year?: number;
  search?: string;
  page?: number;
  page_size?: number;
}

export const floodHistoryService = {
  async getEvents(filters: FloodEventFilters = {}): Promise<HistoricalFloodEvent[]> {
    try {
      const params: Record<string, any> = {
        country: filters.country || "India",
        page: filters.page || 1,
        page_size: filters.page_size || 50,
      };
      if (filters.state && filters.state !== "ALL") params.state = filters.state;
      if (filters.district) params.district = filters.district;
      if (filters.city) params.city = filters.city;
      if (filters.severity && filters.severity !== "all") params.severity = filters.severity;
      if (filters.event_type && filters.event_type !== "all") params.event_type = filters.event_type;
      if (filters.search) params.search = filters.search;
      if (filters.year) params.year = filters.year;

      const res = await apiClient.get<any>("/flood-history/events", { params });
      const rawData = res.data?.data !== undefined ? res.data.data : res.data;
      if (Array.isArray(rawData)) {
        return rawData;
      }
      return [];
    } catch (error) {
      console.warn("Failed to fetch historical flood events:", error);
      return [];
    }
  },

  async getEventDetail(id: string): Promise<HistoricalFloodEvent | null> {
    try {
      const res = await apiClient.get<any>(`/flood-history/events/${id}`);
      const rawData = res.data?.data !== undefined ? res.data.data : res.data;
      return rawData ?? null;
    } catch (error) {
      console.warn(`Failed to fetch flood event detail for ${id}:`, error);
      return null;
    }
  },

  async getPhotoGallery(): Promise<FloodEvidencePhoto[]> {
    try {
      const res = await apiClient.get<any>("/flood-history/gallery");
      const rawData = res.data?.data !== undefined ? res.data.data : res.data;
      if (Array.isArray(rawData)) {
        return rawData;
      }
      return [];
    } catch (error) {
      console.warn("Failed to fetch flood photo gallery:", error);
      return [];
    }
  },

  async getAnalytics(): Promise<FloodAnalyticsData | null> {
    try {
      const res = await apiClient.get<any>("/flood-history/analytics");
      const rawData = res.data?.data !== undefined ? res.data.data : res.data;
      return rawData ?? null;
    } catch (error) {
      console.warn("Failed to fetch flood analytics:", error);
      return null;
    }
  },
};

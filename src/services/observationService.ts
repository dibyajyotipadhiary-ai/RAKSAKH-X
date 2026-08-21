import { apiClient } from "./apiClient";

export interface ObservationData {
  id: string;
  hazard_id?: string;
  type?: string;
  source_name: string;
  source_type: string;
  sensor_id?: string;
  reliability_score?: number;
  parameter: string;
  value?: any;
  unit?: string;
  status: string;
  notes?: string;
  latitude?: number;
  longitude?: number;
  location_name?: string;
  observed_at?: string;
  created_at: string;
}

export interface ObservationApiResponse {
  success: boolean;
  data: ObservationData[];
  message?: string;
}

export const observationService = {
  async getObservations(params?: {
    hazard_id?: string;
    source_type?: string;
    page?: number;
    page_size?: number;
  }): Promise<ObservationData[]> {
    try {
      const response = await apiClient.get<ObservationApiResponse>("/observations", { params });
      if (response.data && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.warn("Failed to fetch observations from FastAPI backend:", error);
      return [];
    }
  },

  async getObservationById(id: string): Promise<ObservationData | null> {
    try {
      const response = await apiClient.get<{ success: boolean; data: ObservationData }>(`/observations/${id}`);
      if (response.data && response.data.data) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.warn(`Failed to fetch observation '${id}' from API:`, error);
      return null;
    }
  },

  async createObservation(payload: Partial<ObservationData>): Promise<ObservationData | null> {
    try {
      const response = await apiClient.post<{ success: boolean; data: ObservationData }>("/observations", payload);
      if (response.data && response.data.data) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.warn("Failed to create observation:", error);
      return null;
    }
  },
};

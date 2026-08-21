import { apiClient } from "./apiClient";

export interface InfrastructureData {
  id: string;
  name: string;
  type: string;
  state?: string;
  district?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  status: string;
  capacity?: number;
  current_occupancy?: number;
  contact_number?: string;
  last_updated: string;
  created_at: string;
}

export interface NearbyInfrastructureData extends InfrastructureData {
  distance_km: number;
  direction?: string;
  verification_status?: string;
  source: string;
}

export interface ReverseGeocodeResponse {
  country: string;
  state: string;
  district: string;
  city_locality: string;
  formatted_address: string;
  latitude: number;
  longitude: number;
  is_in_india: boolean;
  source: string;
}

export interface InfrastructureApiResponse {
  success: boolean;
  data: InfrastructureData[];
  message?: string;
}

export interface NearbyInfrastructureApiResponse {
  success: boolean;
  data: NearbyInfrastructureData[];
  message?: string;
}

export interface EmergencyRouteData {
  success: boolean;
  distance_km: number;
  duration_mins: number;
  geometry: {
    type: string;
    coordinates: [number, number][];
  };
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  source: string;
}

export const infrastructureService = {
  async reverseGeocode(latitude: number, longitude: number): Promise<ReverseGeocodeResponse | null> {
    try {
      const response = await apiClient.get<{ success: boolean; data: ReverseGeocodeResponse }>("/infrastructure/reverse-geocode", {
        params: { latitude, longitude },
      });
      if (response.data && response.data.data) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.warn("Reverse geocode failed:", error);
      return null;
    }
  },
  async getInfrastructure(params?: {
    type?: string;
    status?: string;
    state?: string;
    page?: number;
    page_size?: number;
  }): Promise<InfrastructureData[]> {
    try {
      const response = await apiClient.get<InfrastructureApiResponse>("/infrastructure", { params });
      if (response.data && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.warn("Failed to fetch infrastructure from FastAPI backend:", error);
      return [];
    }
  },

  async getNearbyInfrastructure(
    latitude: number,
    longitude: number,
    radiusKm: number = 25.0,
    type?: string,
  ): Promise<NearbyInfrastructureData[]> {
    try {
      const response = await apiClient.get<NearbyInfrastructureApiResponse>("/infrastructure/nearby", {
        params: { latitude, longitude, radius_km: radiusKm, type },
      });
      if (response.data && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.warn("Failed to fetch nearby infrastructure from API:", error);
      return [];
    }
  },

  async getInfrastructureById(id: string): Promise<InfrastructureData | null> {
    try {
      const response = await apiClient.get<{ success: boolean; data: InfrastructureData }>(`/infrastructure/${id}`);
      if (response.data && response.data.data) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.warn(`Failed to fetch infrastructure asset '${id}' from API:`, error);
      return null;
    }
  },

  async getEmergencyRoute(
    originLat: number,
    originLng: number,
    destLat: number,
    destLng: number,
  ): Promise<EmergencyRouteData | null> {
    try {
      const response = await apiClient.get<{ success: boolean; data: EmergencyRouteData }>("/infrastructure/route/navigate", {
        params: {
          origin_lat: originLat,
          origin_lng: originLng,
          dest_lat: destLat,
          dest_lng: destLng,
        },
      });
      if (response.data && response.data.data) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.warn("Failed to calculate emergency driving route:", error);
      return null;
    }
  },
};

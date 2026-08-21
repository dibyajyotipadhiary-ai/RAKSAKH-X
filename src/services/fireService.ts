import { apiClient } from "./apiClient";
import { MOCK_FIRE_CLUSTERS, type FireClusterData } from "@/data/hazardModuleData";
import type { SeverityLevel } from "@/types";

export interface FireClusterListResponse {
  success: boolean;
  count: number;
  data: any[];
}

function normalizeFireCluster(f: any): FireClusterData {
  const lat = typeof f?.latitude === "number" ? f.latitude : (typeof f?.coordinates?.lat === "number" ? f.coordinates.lat : 21.92);
  const lng = typeof f?.longitude === "number" ? f.longitude : (typeof f?.coordinates?.lng === "number" ? f.coordinates.lng : 86.34);
  const activeHotspots = typeof f?.activeHotspots === "number" ? f.activeHotspots : parseInt(f?.activeHotspots || "0", 10) || 0;
  const affectedArea = typeof f?.affectedAreaHectares === "number" ? f.affectedAreaHectares : parseFloat(f?.affectedAreaHectares || "0") || 0;
  const windSpeed = typeof f?.windSpeedKmph === "number" ? f.windSpeedKmph : parseFloat(f?.windSpeedKmph || "0") || 0;

  return {
    id: f?.id || `FIR-${Math.random().toString(36).substr(2, 6)}`,
    location: f?.location || "Active Fire Location",
    state: f?.state || "India",
    district: f?.district || "",
    coordinates: { lat, lng },
    activeHotspots,
    affectedAreaHectares: affectedArea,
    nearbyPopulation: f?.nearbyPopulation || "Rural Zone",
    windSpeedKmph: windSpeed,
    windDirection: f?.windDirection || "N",
    severity: (f?.severity as SeverityLevel) || (activeHotspots >= 30 ? "critical" : activeHotspots >= 15 ? "high" : "medium"),
    timestamp: f?.detectedAt ? new Date(f.detectedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : (f?.timestamp || "Recently"),
    nearbyInfra: f?.nearbyInfra || "Monitored Area",
  };
}

export const fireService = {
  async getFireClusters(params?: { state?: string }): Promise<FireClusterData[]> {
    try {
      const response = await apiClient.get<FireClusterListResponse>("/fires", { params });
      if (response.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return response.data.data.map(normalizeFireCluster);
      }
      return MOCK_FIRE_CLUSTERS;
    } catch (error) {
      console.warn("Failed to fetch live satellite fire clusters from API, using fallback:", error);
      return MOCK_FIRE_CLUSTERS;
    }
  },

  async getFireClusterById(id: string): Promise<FireClusterData | null> {
    try {
      const response = await apiClient.get<any>(`/fires/${id}`);
      if (response.data) {
        return normalizeFireCluster(response.data);
      }
      return MOCK_FIRE_CLUSTERS.find((f) => f.id === id) ?? null;
    } catch (error) {
      console.warn(`Failed to fetch fire cluster '${id}' from API:`, error);
      return MOCK_FIRE_CLUSTERS.find((f) => f.id === id) ?? null;
    }
  },
};

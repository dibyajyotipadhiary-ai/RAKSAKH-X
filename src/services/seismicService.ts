import { apiClient } from "./apiClient";
import { MOCK_SEISMIC_EVENTS, type SeismicEventData } from "@/data/hazardModuleData";
import type { SeverityLevel } from "@/types";

export interface SeismicEventListResponse {
  success: boolean;
  count: number;
  data: any[];
}

function normalizeSeismicEvent(eq: any): SeismicEventData {
  const lat = typeof eq?.latitude === "number" ? eq.latitude : (typeof eq?.coordinates?.lat === "number" ? eq.coordinates.lat : 20.59);
  const lng = typeof eq?.longitude === "number" ? eq.longitude : (typeof eq?.coordinates?.lng === "number" ? eq.coordinates.lng : 78.96);
  const mag = typeof eq?.magnitude === "number" ? eq.magnitude : parseFloat(eq?.magnitude || "0") || 0;
  const depth = typeof eq?.depthKm === "number" ? eq.depthKm : parseFloat(eq?.depthKm || "10") || 10;
  const radius = typeof eq?.affectedRadiusKm === "number" ? eq.affectedRadiusKm : 30;

  return {
    id: eq?.id || `EQ-${Math.random().toString(36).substr(2, 6)}`,
    magnitude: mag,
    depthKm: depth,
    epicenter: eq?.epicenter || "Regional Epicenter",
    state: eq?.state || "India",
    coordinates: { lat, lng },
    timestamp: eq?.timestamp || (eq?.eventTime ? new Date(eq.eventTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Recently"),
    affectedRadiusKm: radius,
    severity: (eq?.severity as SeverityLevel) || (mag >= 5 ? "high" : mag >= 4 ? "medium" : "low"),
    nearbyCities: Array.isArray(eq?.nearbyCities) ? eq.nearbyCities : [],
  };
}

export const seismicService = {
  async getSeismicEvents(minMagnitude = 0): Promise<SeismicEventData[]> {
    try {
      const response = await apiClient.get<SeismicEventListResponse>("/earthquakes", {
        params: { min_magnitude: minMagnitude },
      });
      if (response.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return response.data.data.map(normalizeSeismicEvent).filter((eq) => eq.magnitude >= minMagnitude);
      }
      return MOCK_SEISMIC_EVENTS.filter((eq) => eq.magnitude >= minMagnitude);
    } catch (error) {
      console.warn("Failed to fetch live seismic activity from API, using fallback:", error);
      return MOCK_SEISMIC_EVENTS.filter((eq) => eq.magnitude >= minMagnitude);
    }
  },

  async getSeismicEventById(id: string): Promise<SeismicEventData | null> {
    try {
      const response = await apiClient.get<any>(`/earthquakes/${id}`);
      if (response.data) {
        return normalizeSeismicEvent(response.data);
      }
      return MOCK_SEISMIC_EVENTS.find((e) => e.id === id) ?? null;
    } catch (error) {
      console.warn(`Failed to fetch seismic event '${id}' from API:`, error);
      return MOCK_SEISMIC_EVENTS.find((e) => e.id === id) ?? null;
    }
  },
};

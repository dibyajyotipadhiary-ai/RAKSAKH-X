import { apiClient } from "./apiClient";
import { MOCK_RIVER_STATIONS, type RiverStationData } from "@/data/hazardModuleData";
import type { SeverityLevel } from "@/types";

export interface RiverStationListResponse {
  success: boolean;
  count: number;
  data: any[];
}

function normalizeRiverStation(r: any): RiverStationData {
  const currentLevel = typeof r?.currentLevelM === "number" ? r.currentLevelM : parseFloat(r?.currentLevelM || "0") || 0;
  const warningLevel = typeof r?.warningLevelM === "number" ? r.warningLevelM : parseFloat(r?.warningLevelM || "0") || 0;
  const dangerLevel = typeof r?.dangerLevelM === "number" ? r.dangerLevelM : parseFloat(r?.dangerLevelM || "0") || 0;
  const flowRate = typeof r?.flowRateCusecs === "number" ? r.flowRateCusecs : parseFloat(r?.flowRateCusecs || "0") || 0;
  const trend = (r?.trend as "rising" | "falling" | "steady") || "steady";
  const status = (r?.status as "operational" | "degraded" | "offline") || "operational";

  const isCritical = dangerLevel > 0 && currentLevel >= dangerLevel;
  const isHigh = warningLevel > 0 && currentLevel >= warningLevel;

  return {
    id: r?.id || `RIV-${Math.random().toString(36).substr(2, 6)}`,
    riverName: r?.riverName || "River",
    stationName: r?.stationName || "Station",
    state: r?.state || "India",
    district: r?.district || "",
    currentLevelM: currentLevel,
    warningLevelM: warningLevel,
    dangerLevelM: dangerLevel,
    flowRateCusecs: flowRate,
    trend,
    status,
    severity: (r?.severity as SeverityLevel) || (isCritical ? "critical" : isHigh ? "high" : "low"),
    hourlyHistory: Array.isArray(r?.hourlyHistory)
      ? r.hourlyHistory.map((h: any) => ({
          time: h?.time || "Now",
          level: typeof h?.level === "number" ? h.level : parseFloat(h?.level || "0") || 0,
          danger: typeof h?.danger === "number" ? h.danger : parseFloat(h?.danger || "0") || 0,
        }))
      : [],
  };
}

export const riverService = {
  async getRiverStations(params?: { state?: string; river?: string }): Promise<RiverStationData[]> {
    try {
      const response = await apiClient.get<RiverStationListResponse>("/rivers", { params });
      if (response.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return response.data.data.map(normalizeRiverStation);
      }
      return MOCK_RIVER_STATIONS;
    } catch (error) {
      console.warn("Failed to fetch live river telemetry from API, using fallback:", error);
      return MOCK_RIVER_STATIONS;
    }
  },

  async getRiverStationById(id: string): Promise<RiverStationData | null> {
    try {
      const response = await apiClient.get<any>(`/rivers/${id}`);
      if (response.data) {
        return normalizeRiverStation(response.data);
      }
      return MOCK_RIVER_STATIONS.find((s) => s.id === id) ?? null;
    } catch (error) {
      console.warn(`Failed to fetch river station '${id}' from API:`, error);
      return MOCK_RIVER_STATIONS.find((s) => s.id === id) ?? null;
    }
  },
};

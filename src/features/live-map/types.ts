export type AlertSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type HazardCategory =
  | "All"
  | "Flood"
  | "Flash Flood"
  | "Cyclone"
  | "Heavy Rain"
  | "Thunderstorm"
  | "Lightning"
  | "Earthquake"
  | "Landslide"
  | "Heat Wave"
  | "Cold Wave"
  | "Tsunami"
  | "Forest Fire"
  | "Urban Flood"
  | "Drought"
  | "Avalanche"
  | "Weather"
  | "Other";

export interface DisasterMapAlertWeather {
  temperature?: number;
  condition?: string;
  rainProbability?: number;
  windSpeedKmph?: number;
  humidity?: number;
}

export interface DisasterMapAlert {
  id: string;
  title: string;
  hazardType: string;
  category: HazardCategory;
  severity: AlertSeverity;
  status: "ACTIVE" | "UPDATE" | "EXPIRED" | "TEST";
  state: string;
  district?: string;
  locationName: string;
  latitude: number;
  longitude: number;
  affectedRadiusKm?: number;
  issuedAt: string;
  updatedAt?: string;
  expiresAt?: string;
  issuingAuthority: string;
  summary: string;
  description: string;
  recommendedAction?: string;
  source: string;
  sourceUrl?: string;
  sourceEventId?: string;
  polygonCoordinates?: [number, number][];
  weatherContext?: DisasterMapAlertWeather;
  capAreaDesc?: string;
  capCategory?: string;
  isMockOrDemo?: boolean;
}

export type MapBaseStyle = "default" | "satellite" | "terrain";

export interface MapLayerToggles {
  disasterAlerts: boolean;
  sachetCapAlerts: boolean;
  imdForecast: boolean;
  weatherRadar: boolean;
  seismicEvents: boolean;
  waterLevels: boolean;
  stateBoundaries: boolean;
}

export interface LiveMapMetrics {
  totalActive: number;
  highPriority: number;
  criticalCount: number;
  statesAffected: number;
  lastUpdatedTime: string;
  lastSyncTimestamp: number;
}

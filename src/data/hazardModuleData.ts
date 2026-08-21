import type { SeverityLevel, HazardType } from "@/types";

// ─────────────────────────────────────────────────────────────────────────────
// 1. Weather Module Data (IMD Weather Intelligence)
// ─────────────────────────────────────────────────────────────────────────────

export interface WeatherStationData {
  id: string;
  stationName: string;
  state: string;
  tempC: number;
  feelsLikeC: number;
  rainfall24hMm: number;
  humidityPct: number;
  windKmph: number;
  windDirection: string;
  pressureHpa: number;
  condition: string;
  warningLevel: SeverityLevel;
  forecast: { day: string; condition: string; highC: number; lowC: number; rainProbPct: number }[];
}

export const MOCK_WEATHER_STATIONS: WeatherStationData[] = [
  {
    id: "WX-DL-01",
    stationName: "Safdarjung Observatory (Delhi)",
    state: "Delhi",
    tempC: 38.4,
    feelsLikeC: 43.2,
    rainfall24hMm: 112.5,
    humidityPct: 88,
    windKmph: 24,
    windDirection: "ENE",
    pressureHpa: 998.2,
    condition: "Heavy Rain & Squall",
    warningLevel: "critical",
    forecast: [
      { day: "Today", condition: "Heavy Rain", highC: 38, lowC: 28, rainProbPct: 95 },
      { day: "Tomorrow", condition: "Moderate Rain", highC: 35, lowC: 27, rainProbPct: 80 },
      { day: "Day 3", condition: "Thunderstorms", highC: 34, lowC: 26, rainProbPct: 65 },
      { day: "Day 4", condition: "Partly Cloudy", highC: 36, lowC: 27, rainProbPct: 30 },
    ],
  },
  {
    id: "WX-WB-01",
    stationName: "Kolkata Alipore Met Office",
    state: "West Bengal",
    tempC: 31.2,
    feelsLikeC: 39.8,
    rainfall24hMm: 185.0,
    humidityPct: 96,
    windKmph: 115,
    windDirection: "SE",
    pressureHpa: 978.5,
    condition: "Severe Cyclonic Storm",
    warningLevel: "critical",
    forecast: [
      { day: "Today", condition: "Cyclonic Storm", highC: 31, lowC: 26, rainProbPct: 100 },
      { day: "Tomorrow", condition: "Heavy Rain", highC: 32, lowC: 26, rainProbPct: 90 },
      { day: "Day 3", condition: "Light Rain", highC: 33, lowC: 27, rainProbPct: 40 },
      { day: "Day 4", condition: "Sunny", highC: 35, lowC: 28, rainProbPct: 10 },
    ],
  },
  {
    id: "WX-RJ-01",
    stationName: "Barmer Met Observatory",
    state: "Rajasthan",
    tempC: 48.5,
    feelsLikeC: 51.0,
    rainfall24hMm: 0.0,
    humidityPct: 18,
    windKmph: 32,
    windDirection: "WNW",
    pressureHpa: 1002.1,
    condition: "Extreme Heatwave",
    warningLevel: "critical",
    forecast: [
      { day: "Today", condition: "Extreme Heat", highC: 48, lowC: 33, rainProbPct: 0 },
      { day: "Tomorrow", condition: "Severe Heat", highC: 47, lowC: 32, rainProbPct: 0 },
      { day: "Day 3", condition: "Hot & Sunny", highC: 46, lowC: 31, rainProbPct: 0 },
      { day: "Day 4", condition: "Sunny", highC: 45, lowC: 30, rainProbPct: 5 },
    ],
  },
  {
    id: "WX-AS-01",
    stationName: "Guwahati LGBI Met Office",
    state: "Assam",
    tempC: 29.5,
    feelsLikeC: 34.0,
    rainfall24hMm: 142.0,
    humidityPct: 92,
    windKmph: 18,
    windDirection: "NE",
    pressureHpa: 1000.4,
    condition: "Widespread Torrential Rain",
    warningLevel: "high",
    forecast: [
      { day: "Today", condition: "Heavy Rain", highC: 30, lowC: 25, rainProbPct: 95 },
      { day: "Tomorrow", condition: "Heavy Rain", highC: 29, lowC: 24, rainProbPct: 90 },
      { day: "Day 3", condition: "Moderate Rain", highC: 31, lowC: 25, rainProbPct: 70 },
      { day: "Day 4", condition: "Showers", highC: 32, lowC: 26, rainProbPct: 50 },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 2. River Module Data (CWC River Flood Monitoring)
// ─────────────────────────────────────────────────────────────────────────────

export interface RiverStationData {
  id: string;
  riverName: string;
  stationName: string;
  state: string;
  district: string;
  currentLevelM: number;
  warningLevelM: number;
  dangerLevelM: number;
  flowRateCusecs: number;
  trend: "rising" | "falling" | "steady";
  status: "operational" | "degraded" | "offline";
  severity: SeverityLevel;
  hourlyHistory: { time: string; level: number; danger: number }[];
}

export const MOCK_RIVER_STATIONS: RiverStationData[] = [
  {
    id: "RIV-DL-01",
    riverName: "Yamuna",
    stationName: "Old Railway Bridge (Delhi)",
    state: "Delhi",
    district: "East Delhi",
    currentLevelM: 206.45,
    warningLevelM: 204.50,
    dangerLevelM: 205.33,
    flowRateCusecs: 325000,
    trend: "rising",
    status: "operational",
    severity: "critical",
    hourlyHistory: [
      { time: "00:00", level: 204.80, danger: 205.33 },
      { time: "04:00", level: 205.10, danger: 205.33 },
      { time: "08:00", level: 205.45, danger: 205.33 },
      { time: "12:00", level: 205.90, danger: 205.33 },
      { time: "16:00", level: 206.20, danger: 205.33 },
      { time: "Now",   level: 206.45, danger: 205.33 },
    ],
  },
  {
    id: "RIV-AS-01",
    riverName: "Barak",
    stationName: "Annapurna Ghat (Silchar)",
    state: "Assam",
    district: "Cachar",
    currentLevelM: 21.05,
    warningLevelM: 19.33,
    dangerLevelM: 19.83,
    flowRateCusecs: 185000,
    trend: "rising",
    status: "operational",
    severity: "critical",
    hourlyHistory: [
      { time: "00:00", level: 19.40, danger: 19.83 },
      { time: "04:00", level: 19.90, danger: 19.83 },
      { time: "08:00", level: 20.30, danger: 19.83 },
      { time: "12:00", level: 20.75, danger: 19.83 },
      { time: "16:00", level: 20.95, danger: 19.83 },
      { time: "Now",   level: 21.05, danger: 19.83 },
    ],
  },
  {
    id: "RIV-MH-01",
    riverName: "Krishna",
    stationName: "Koyna Dam Discharge Point",
    state: "Maharashtra",
    district: "Satara",
    currentLevelM: 658.20,
    warningLevelM: 655.00,
    dangerLevelM: 657.00,
    flowRateCusecs: 45000,
    trend: "steady",
    status: "operational",
    severity: "high",
    hourlyHistory: [
      { time: "00:00", level: 656.00, danger: 657.00 },
      { time: "04:00", level: 656.80, danger: 657.00 },
      { time: "08:00", level: 657.50, danger: 657.00 },
      { time: "12:00", level: 658.00, danger: 657.00 },
      { time: "16:00", level: 658.15, danger: 657.00 },
      { time: "Now",   level: 658.20, danger: 657.00 },
    ],
  },
  {
    id: "RIV-BR-01",
    riverName: "Kosi",
    stationName: "Birpur Barrage",
    state: "Bihar",
    district: "Supaul",
    currentLevelM: 74.50,
    warningLevelM: 73.80,
    dangerLevelM: 74.20,
    flowRateCusecs: 210000,
    trend: "falling",
    status: "operational",
    severity: "medium",
    hourlyHistory: [
      { time: "00:00", level: 75.10, danger: 74.20 },
      { time: "04:00", level: 74.90, danger: 74.20 },
      { time: "08:00", level: 74.80, danger: 74.20 },
      { time: "12:00", level: 74.65, danger: 74.20 },
      { time: "16:00", level: 74.55, danger: 74.20 },
      { time: "Now",   level: 74.50, danger: 74.20 },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 3. Earthquakes Module Data (NCS Seismic Activity)
// ─────────────────────────────────────────────────────────────────────────────

export interface SeismicEventData {
  id: string;
  magnitude: number;
  depthKm: number;
  epicenter: string;
  state: string;
  coordinates: { lat: number; lng: number };
  timestamp: string;
  affectedRadiusKm: number;
  severity: SeverityLevel;
  nearbyCities: { name: string; distanceKm: number }[];
}

export const MOCK_SEISMIC_EVENTS: SeismicEventData[] = [
  {
    id: "EQ-2026-094",
    magnitude: 5.4,
    depthKm: 10,
    epicenter: "Nagaon, Kopili Fault Zone",
    state: "Assam",
    coordinates: { lat: 26.35, lng: 92.68 },
    timestamp: "2h ago",
    affectedRadiusKm: 80,
    severity: "high",
    nearbyCities: [
      { name: "Nagaon", distanceKm: 12 },
      { name: "Guwahati", distanceKm: 85 },
      { name: "Tezpur", distanceKm: 52 },
    ],
  },
  {
    id: "EQ-2026-092",
    magnitude: 4.2,
    depthKm: 15,
    epicenter: "Uttarkashi, Central Himalayan Thrust",
    state: "Uttarakhand",
    coordinates: { lat: 30.72, lng: 78.44 },
    timestamp: "6h ago",
    affectedRadiusKm: 45,
    severity: "medium",
    nearbyCities: [
      { name: "Uttarkashi", distanceKm: 8 },
      { name: "Tehri", distanceKm: 42 },
      { name: "Dehradun", distanceKm: 88 },
    ],
  },
  {
    id: "EQ-2026-089",
    magnitude: 3.8,
    depthKm: 8,
    epicenter: "Kutch fault area near Bhuj",
    state: "Gujarat",
    coordinates: { lat: 23.25, lng: 69.67 },
    timestamp: "12h ago",
    affectedRadiusKm: 30,
    severity: "low",
    nearbyCities: [
      { name: "Bhuj", distanceKm: 15 },
      { name: "Gandhidham", distanceKm: 58 },
    ],
  },
  {
    id: "EQ-2026-084",
    magnitude: 5.8,
    depthKm: 35,
    epicenter: "Nicobar Islands Region",
    state: "Andaman and Nicobar",
    coordinates: { lat: 7.12, lng: 93.78 },
    timestamp: "18h ago",
    affectedRadiusKm: 140,
    severity: "high",
    nearbyCities: [
      { name: "Campbell Bay", distanceKm: 45 },
      { name: "Port Blair", distanceKm: 320 },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 4. Forest Fires Module Data (FSI / MODIS-FIRMS)
// ─────────────────────────────────────────────────────────────────────────────

export interface FireClusterData {
  id: string;
  location: string;
  state: string;
  district: string;
  coordinates: { lat: number; lng: number };
  activeHotspots: number;
  affectedAreaHectares: number;
  nearbyPopulation: string;
  windSpeedKmph: number;
  windDirection: string;
  severity: SeverityLevel;
  timestamp: string;
  nearbyInfra: string;
}

export const MOCK_FIRE_CLUSTERS: FireClusterData[] = [
  {
    id: "FIR-401",
    location: "Similipal Tiger Reserve Core Zone",
    state: "Odisha",
    district: "Mayurbhanj",
    coordinates: { lat: 21.92, lng: 86.34 },
    activeHotspots: 42,
    affectedAreaHectares: 1250,
    nearbyPopulation: "85,000",
    windSpeedKmph: 28,
    windDirection: "SW",
    severity: "high",
    timestamp: "2h ago",
    nearbyInfra: "Baripada Range Forest Office (2km)",
  },
  {
    id: "FIR-398",
    location: "Bandipur National Park South Fringe",
    state: "Karnataka",
    district: "Chamarajanagar",
    coordinates: { lat: 11.66, lng: 76.62 },
    activeHotspots: 18,
    affectedAreaHectares: 480,
    nearbyPopulation: "32,000",
    windSpeedKmph: 18,
    windDirection: "NE",
    severity: "medium",
    timestamp: "5h ago",
    nearbyInfra: "Moyar Wildlife Checkpost (4km)",
  },
  {
    id: "FIR-394",
    location: "Almora Pine Forest Belt",
    state: "Uttarakhand",
    district: "Almora",
    coordinates: { lat: 29.59, lng: 79.65 },
    activeHotspots: 24,
    affectedAreaHectares: 620,
    nearbyPopulation: "45,000",
    windSpeedKmph: 22,
    windDirection: "NW",
    severity: "medium",
    timestamp: "8h ago",
    nearbyInfra: "Almora District Hospital (6km)",
  },
];

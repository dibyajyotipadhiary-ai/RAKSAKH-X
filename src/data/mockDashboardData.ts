import type { SeverityLevel, HazardType } from "@/types";

// ─────────────────────────────────────────────────────────────────────────────
// National High-Level Metrics
// ─────────────────────────────────────────────────────────────────────────────

export interface NationalMetrics {
  activeAlerts: number;
  criticalAlerts: number;
  affectedDistricts: number;
  affectedPopulation: string; // e.g. "14.2M"
  affectedPopulationRaw: number;
  verifiedCrowdReports: number;
  activeDataSources: number;
  totalDataSources: number;
  lastSyncTime: string;
}

export const MOCK_NATIONAL_METRICS: NationalMetrics = {
  activeAlerts: 142,
  criticalAlerts: 8,
  affectedDistricts: 87,
  affectedPopulation: "14.8M",
  affectedPopulationRaw: 14820000,
  verifiedCrowdReports: 1248,
  activeDataSources: 18,
  totalDataSources: 18,
  lastSyncTime: new Date().toISOString(),
};

// ─────────────────────────────────────────────────────────────────────────────
// Critical & Active Alerts
// ─────────────────────────────────────────────────────────────────────────────

export interface DashboardAlert {
  id: string;
  title: string;
  hazardType: HazardType;
  severity: SeverityLevel;
  state: string;
  district: string;
  issuedBy: string;
  timestamp: string;
  affectedPopulation: string;
  confidenceScore: number; // 0-100
  summary: string;
  status: "active" | "acknowledged" | "resolved";
  coordinates: { lat: number; lng: number };
}

export const MOCK_CRITICAL_ALERTS: DashboardAlert[] = [
  {
    id: "ALT-2026-0891",
    title: "Severe Cyclonic Storm 'REMAL' Landfall Alert",
    hazardType: "cyclone",
    severity: "critical",
    state: "West Bengal",
    district: "South 24 Parganas, North 24 Parganas, Purba Medinipur",
    issuedBy: "IMD Cyclone Warning Centre, Kolkata",
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    affectedPopulation: "4.2M",
    confidenceScore: 96,
    summary: "Landfall process initiated with wind speeds 110-120 kmph gusting to 135 kmph. Heavy to extremely heavy rainfall over coastal districts.",
    status: "active",
    coordinates: { lat: 21.64, lng: 88.24 },
  },
  {
    id: "ALT-2026-0888",
    title: "Yamuna River Severe Flood Level Breach - Warning Level +1.8m",
    hazardType: "flood",
    severity: "critical",
    state: "Delhi",
    district: "Central Delhi, East Delhi, North East Delhi",
    issuedBy: "Central Water Commission (CWC), New Delhi",
    timestamp: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    affectedPopulation: "1.8M",
    confidenceScore: 98,
    summary: "Water discharge from Hathnikund Barrage reached 3.2 lakh cusecs. Low-lying areas along Yamuna floodplains ordered for immediate evacuation.",
    status: "active",
    coordinates: { lat: 28.65, lng: 77.24 },
  },
  {
    id: "ALT-2026-0884",
    title: "Glacier Lake Outflow Flood (GLOF) Warning - Alaknanda Basin",
    hazardType: "landslide",
    severity: "critical",
    state: "Uttarakhand",
    district: "Chamoli, Rudraprayag",
    issuedBy: "IIRS-ISRO / Wadia Institute of Himalayan Geology",
    timestamp: new Date(Date.now() - 78 * 60 * 1000).toISOString(),
    affectedPopulation: "320K",
    confidenceScore: 89,
    summary: "Rapid water expansion detected in Rishiganga proglacial lake. Downstream alert activated along Alaknanda river valley.",
    status: "active",
    coordinates: { lat: 30.55, lng: 79.56 },
  },
  {
    id: "ALT-2026-0880",
    title: "Severe Heatwave 'Red Warning' - Temp 48.5°C Exceeded",
    hazardType: "heatwave",
    severity: "critical",
    state: "Rajasthan",
    district: "Barmer, Jaisalmer, Churu, Bikaner",
    issuedBy: "IMD Meteorological Centre, Jaipur",
    timestamp: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
    affectedPopulation: "5.6M",
    confidenceScore: 99,
    summary: "Day temperatures continuing 6-8°C above normal. Severe heatwave to warm night conditions over western districts.",
    status: "active",
    coordinates: { lat: 25.75, lng: 71.39 },
  },
  {
    id: "ALT-2026-0876",
    title: "Magnitude 5.4 Earthquake - Kopili Fault Zone",
    hazardType: "earthquake",
    severity: "high",
    state: "Assam",
    district: "Nagaon, Karbi Anglong, Hojai",
    issuedBy: "National Centre for Seismology (NCS), New Delhi",
    timestamp: new Date(Date.now() - 145 * 60 * 1000).toISOString(),
    affectedPopulation: "950K",
    confidenceScore: 94,
    summary: "Focal depth 10 km. Strong tremors felt across Brahmaputra valley. Minor structural wall cracks reported in older masonry buildings.",
    status: "acknowledged",
    coordinates: { lat: 26.35, lng: 92.68 },
  },
  {
    id: "ALT-2026-0872",
    title: "Forest Fire Hotspot Surge - Similipal National Park",
    hazardType: "fire",
    severity: "high",
    state: "Odisha",
    district: "Mayurbhanj",
    issuedBy: "Forest Survey of India (FSI) / MODIS-FIRMS",
    timestamp: new Date(Date.now() - 190 * 60 * 1000).toISOString(),
    affectedPopulation: "85K",
    confidenceScore: 91,
    summary: "42 active thermal anomalies detected in core biosphere zone. High surface wind speeds causing rapid propagation.",
    status: "active",
    coordinates: { lat: 21.92, lng: 86.34 },
  },
  {
    id: "ALT-2026-0868",
    title: "Koyna Dam High Discharge Warning - Krishna Basin",
    hazardType: "flood",
    severity: "high",
    state: "Maharashtra",
    district: "Satara, Sangli, Kolhapur",
    issuedBy: "Water Resources Department, Govt of Maharashtra",
    timestamp: new Date(Date.now() - 240 * 60 * 1000).toISOString(),
    affectedPopulation: "1.1M",
    confidenceScore: 95,
    summary: "Controlled spillway discharge increased to 45,000 cusecs due to heavy catchment rainfall. Riverbank inundation expected.",
    status: "acknowledged",
    coordinates: { lat: 17.39, lng: 73.74 },
  },
  {
    id: "ALT-2026-0860",
    title: "Coastal Erosion & High Swell Waves Alert",
    hazardType: "tsunami",
    severity: "medium",
    state: "Kerala",
    district: "Thiruvananthapuram, Kollam, Alappuzha",
    issuedBy: "INCOIS, Hyderabad",
    timestamp: new Date(Date.now() - 320 * 60 * 1000).toISOString(),
    affectedPopulation: "450K",
    confidenceScore: 88,
    summary: "Swell waves of 2.5m to 3.2m expected along southwest coast. Fishermen advised not to venture into sea.",
    status: "active",
    coordinates: { lat: 8.52, lng: 76.93 },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// State Risk Dataset (All 28 States + 8 UTs or key regional coverage)
// ─────────────────────────────────────────────────────────────────────────────

export interface StateRiskItem {
  code: string;
  name: string;
  riskLevel: SeverityLevel;
  activeAlerts: number;
  affectedDistricts: number;
  totalDistricts: number;
  affectedPopulation: string;
  primaryHazard: HazardType;
  lastUpdated: string;
}

export const MOCK_STATE_RISK_DATA: StateRiskItem[] = [
  { code: "WB", name: "West Bengal", riskLevel: "critical", activeAlerts: 18, affectedDistricts: 11, totalDistricts: 23, affectedPopulation: "4.2M", primaryHazard: "cyclone", lastUpdated: "5m ago" },
  { code: "UT", name: "Uttarakhand", riskLevel: "critical", activeAlerts: 14, affectedDistricts: 7, totalDistricts: 13, affectedPopulation: "1.4M", primaryHazard: "landslide", lastUpdated: "12m ago" },
  { code: "RJ", name: "Rajasthan", riskLevel: "critical", activeAlerts: 16, affectedDistricts: 14, totalDistricts: 50, affectedPopulation: "5.6M", primaryHazard: "heatwave", lastUpdated: "8m ago" },
  { code: "AS", name: "Assam", riskLevel: "high", activeAlerts: 12, affectedDistricts: 9, totalDistricts: 31, affectedPopulation: "2.1M", primaryHazard: "flood", lastUpdated: "15m ago" },
  { code: "DL", name: "Delhi (NCT)", riskLevel: "high", activeAlerts: 7, affectedDistricts: 5, totalDistricts: 11, affectedPopulation: "1.8M", primaryHazard: "flood", lastUpdated: "2m ago" },
  { code: "MH", name: "Maharashtra", riskLevel: "high", activeAlerts: 15, affectedDistricts: 10, totalDistricts: 36, affectedPopulation: "2.4M", primaryHazard: "flood", lastUpdated: "22m ago" },
  { code: "OD", name: "Odisha", riskLevel: "high", activeAlerts: 11, affectedDistricts: 6, totalDistricts: 30, affectedPopulation: "1.1M", primaryHazard: "fire", lastUpdated: "18m ago" },
  { code: "HP", name: "Himachal Pradesh", riskLevel: "high", activeAlerts: 9, affectedDistricts: 5, totalDistricts: 12, affectedPopulation: "620K", primaryHazard: "landslide", lastUpdated: "30m ago" },
  { code: "BR", name: "Bihar", riskLevel: "medium", activeAlerts: 8, affectedDistricts: 6, totalDistricts: 38, affectedPopulation: "1.9M", primaryHazard: "flood", lastUpdated: "45m ago" },
  { code: "KL", name: "Kerala", riskLevel: "medium", activeAlerts: 6, affectedDistricts: 4, totalDistricts: 14, affectedPopulation: "450K", primaryHazard: "tsunami", lastUpdated: "1h ago" },
  { code: "GJ", name: "Gujarat", riskLevel: "medium", activeAlerts: 7, affectedDistricts: 4, totalDistricts: 33, affectedPopulation: "780K", primaryHazard: "heatwave", lastUpdated: "40m ago" },
  { code: "TN", name: "Tamil Nadu", riskLevel: "medium", activeAlerts: 5, affectedDistricts: 3, totalDistricts: 38, affectedPopulation: "390K", primaryHazard: "cyclone", lastUpdated: "1h ago" },
  { code: "JK", name: "Jammu and Kashmir", riskLevel: "medium", activeAlerts: 4, affectedDistricts: 2, totalDistricts: 20, affectedPopulation: "280K", primaryHazard: "landslide", lastUpdated: "2h ago" },
  { code: "MP", name: "Madhya Pradesh", riskLevel: "low", activeAlerts: 3, affectedDistricts: 1, totalDistricts: 55, affectedPopulation: "140K", primaryHazard: "heatwave", lastUpdated: "3h ago" },
  { code: "KA", name: "Karnataka", riskLevel: "low", activeAlerts: 2, affectedDistricts: 1, totalDistricts: 31, affectedPopulation: "95K", primaryHazard: "flood", lastUpdated: "2h ago" },
  { code: "AP", name: "Andhra Pradesh", riskLevel: "low", activeAlerts: 3, affectedDistricts: 2, totalDistricts: 26, affectedPopulation: "210K", primaryHazard: "cyclone", lastUpdated: "4h ago" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Chart Data - Hazards Over Time (Past 24 hours)
// ─────────────────────────────────────────────────────────────────────────────

export interface TimeSeriesDataPoint {
  time: string;
  floods: number;
  heatwaves: number;
  earthquakes: number;
  fires: number;
  cyclones: number;
}

export const MOCK_HAZARDS_OVER_TIME: TimeSeriesDataPoint[] = [
  { time: "00:00", floods: 28, heatwaves: 12, earthquakes: 4, fires: 14, cyclones: 3 },
  { time: "04:00", floods: 32, heatwaves: 10, earthquakes: 6, fires: 12, cyclones: 5 },
  { time: "08:00", floods: 45, heatwaves: 22, earthquakes: 5, fires: 18, cyclones: 8 },
  { time: "12:00", floods: 54, heatwaves: 38, earthquakes: 7, fires: 26, cyclones: 10 },
  { time: "16:00", floods: 58, heatwaves: 42, earthquakes: 8, fires: 28, cyclones: 12 },
  { time: "20:00", floods: 52, heatwaves: 35, earthquakes: 6, fires: 20, cyclones: 11 },
  { time: "Now",   floods: 48, heatwaves: 34, earthquakes: 6, fires: 17, cyclones: 10 },
];

// ─────────────────────────────────────────────────────────────────────────────
// Chart Data - Hazards by Category
// ─────────────────────────────────────────────────────────────────────────────

export interface CategoryDataPoint {
  category: string;
  count: number;
  color: string;
}

export const MOCK_HAZARDS_BY_CATEGORY: CategoryDataPoint[] = [
  { category: "Floods & Heavy Rain", count: 48, color: "hsl(210 90% 58%)" },
  { category: "Extreme Heatwave",    count: 34, color: "hsl(22 95% 56%)" },
  { category: "Forest Fires",        count: 17, color: "hsl(0 85% 58%)" },
  { category: "Seismic / Quakes",    count: 14, color: "hsl(45 95% 52%)" },
  { category: "Cyclones & Swells",   count: 12, color: "hsl(28 95% 55%)" },
  { category: "Landslides / GLOF",   count: 17, color: "hsl(142 55% 48%)" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Chart Data - State Risk Distribution
// ─────────────────────────────────────────────────────────────────────────────

export const MOCK_STATE_RISK_DISTRIBUTION = [
  { level: "Critical", count: 3, color: "hsl(0 85% 58%)" },
  { level: "High",     count: 5, color: "hsl(22 95% 56%)" },
  { level: "Moderate", count: 6, color: "hsl(45 95% 52%)" },
  { level: "Low",      count: 14, color: "hsl(142 55% 48%)" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Recent Verified Crowd Reports
// ─────────────────────────────────────────────────────────────────────────────

export interface CrowdReportItem {
  id: string;
  location: string;
  state: string;
  category: HazardType;
  title: string;
  confidenceScore: number;
  timestamp: string;
  reporterRole: string;
  mediaCount: number;
  status: "verified" | "investigating" | "flagged";
}

export const MOCK_CROWD_REPORTS: CrowdReportItem[] = [
  {
    id: "CR-9042",
    location: "Silchar, Cachar District",
    state: "Assam",
    category: "flood",
    title: "Embankment Breach near Madhura River point 4B — Water entering residential wards 12 & 14",
    confidenceScore: 94,
    timestamp: "12m ago",
    reporterRole: "District Response Volunteer (AP आपदा मित्र)",
    mediaCount: 3,
    status: "verified",
  },
  {
    id: "CR-9038",
    location: "Badrinath Highway (NH-07) Km 42",
    state: "Uttarakhand",
    category: "landslide",
    title: "Debris boulder slide blocking both lanes near Helang. Vehicles stranded.",
    confidenceScore: 91,
    timestamp: "28m ago",
    reporterRole: "BRO Highway Controller",
    mediaCount: 2,
    status: "verified",
  },
  {
    id: "CR-9035",
    location: "Digha Sea Beach",
    state: "West Bengal",
    category: "cyclone",
    title: "Storm surge breaking sea wall barrier near Old Digha jetty. Sea water inundating shops.",
    confidenceScore: 88,
    timestamp: "45m ago",
    reporterRole: "Local Coastal Guard Civilian Liaison",
    mediaCount: 5,
    status: "verified",
  },
  {
    id: "CR-9029",
    location: "Jodhpur Grain Market (Mandi)",
    state: "Rajasthan",
    category: "heatwave",
    title: "Multiple cases of heat stroke among daily workers. Emergency cooling shed requested.",
    confidenceScore: 85,
    timestamp: "1h ago",
    reporterRole: "Red Cross Field Unit",
    mediaCount: 1,
    status: "verified",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Infrastructure Exposure Summary
// ─────────────────────────────────────────────────────────────────────────────

export interface InfraSectorStatus {
  sector: string;
  icon: string;
  totalMonitored: number;
  normalCount: number;
  alertCount: number;
  criticalCount: number;
  operationalPct: number;
  statusText: string;
}

export const MOCK_INFRA_EXPOSURE: InfraSectorStatus[] = [
  { sector: "Major Dams & Reservoirs", icon: "Waves", totalMonitored: 86, normalCount: 78, alertCount: 5, criticalCount: 3, operationalPct: 90.6, statusText: "3 reservoirs exceeding 85% capacity (Koyna, Hathnikund, Mullaperiyar)" },
  { sector: "Electrical Power Grid", icon: "Zap", totalMonitored: 240, normalCount: 236, alertCount: 3, criticalCount: 1, operationalPct: 98.3, statusText: "1 regional 220kV substation submerged in Cachar, Assam" },
  { sector: "Telecommunication Towers", icon: "Radio", totalMonitored: 1450, normalCount: 1380, alertCount: 56, criticalCount: 14, operationalPct: 95.1, statusText: "14 towers offline in Chamoli GLOF affected valley" },
  { sector: "National Highways & Rail", icon: "Truck", totalMonitored: 112, normalCount: 104, alertCount: 6, criticalCount: 2, operationalPct: 92.8, statusText: "NH-07 (UK) blocked; Eastern Railway coastal section speed restriction" },
  { sector: "Emergency Hospitals", icon: "Hospital", totalMonitored: 320, normalCount: 316, alertCount: 3, criticalCount: 1, operationalPct: 98.7, statusText: "Silchar Civil Hospital operating on generator backup" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Recent National Emergency Timeline Events
// ─────────────────────────────────────────────────────────────────────────────

export const MOCK_RECENT_TIMELINE_EVENTS = [
  {
    id: "TL-01",
    time: "13:25 IST",
    title: "NDRF Deployment Order #42 Issued",
    description: "4 NDRF Battalions (approx 180 personnel) deployed to South 24 Parganas for Cyclone Remal relief.",
    severity: "critical" as SeverityLevel,
  },
  {
    id: "TL-02",
    time: "12:50 IST",
    title: "CWC Red Bulletin for Yamuna River",
    description: "Yamuna river water level at Old Railway Bridge recorded at 206.45 meters (Danger Level: 205.33m).",
    severity: "critical" as SeverityLevel,
  },
  {
    id: "TL-03",
    time: "11:15 IST",
    title: "IMD Red Heatwave Advisory Extended",
    description: "Severe heatwave condition extended to cover East Rajasthan and parts of Haryana-Punjab till Aug 18.",
    severity: "high" as SeverityLevel,
  },
  {
    id: "TL-04",
    time: "09:40 IST",
    title: "Air Force Helicopters put on Standby in Dehradun",
    description: "IAF Mi-17 V5 helicopters positioned at Jolly Grant airport for high-altitude Chamoli evacuation.",
    severity: "high" as SeverityLevel,
  },
  {
    id: "TL-05",
    time: "08:10 IST",
    title: "FSI Satellite Thermal Anomaly Scan Complete",
    description: "FSI MODIS/VIIRS satellite pass identified 42 forest fire hotspots in Similipal Odisha.",
    severity: "medium" as SeverityLevel,
  },
];

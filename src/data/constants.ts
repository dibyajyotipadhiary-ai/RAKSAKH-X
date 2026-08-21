import type { IndianState } from "@/types";

export const INDIAN_STATES: IndianState[] = [
  { code: "AN", name: "Andaman and Nicobar Islands", capital: "Port Blair", region: "east" },
  { code: "AP", name: "Andhra Pradesh", capital: "Amaravati", region: "south" },
  { code: "AR", name: "Arunachal Pradesh", capital: "Itanagar", region: "northeast" },
  { code: "AS", name: "Assam", capital: "Dispur", region: "northeast" },
  { code: "BR", name: "Bihar", capital: "Patna", region: "east" },
  { code: "CH", name: "Chandigarh", capital: "Chandigarh", region: "north" },
  { code: "CG", name: "Chhattisgarh", capital: "Raipur", region: "central" },
  { code: "DD", name: "Dadra and Nagar Haveli and Daman and Diu", capital: "Daman", region: "west" },
  { code: "DL", name: "Delhi", capital: "New Delhi", region: "north" },
  { code: "GA", name: "Goa", capital: "Panaji", region: "west" },
  { code: "GJ", name: "Gujarat", capital: "Gandhinagar", region: "west" },
  { code: "HR", name: "Haryana", capital: "Chandigarh", region: "north" },
  { code: "HP", name: "Himachal Pradesh", capital: "Shimla", region: "north" },
  { code: "JK", name: "Jammu and Kashmir", capital: "Srinagar / Jammu", region: "north" },
  { code: "JH", name: "Jharkhand", capital: "Ranchi", region: "east" },
  { code: "KA", name: "Karnataka", capital: "Bengaluru", region: "south" },
  { code: "KL", name: "Kerala", capital: "Thiruvananthapuram", region: "south" },
  { code: "LA", name: "Ladakh", capital: "Leh", region: "north" },
  { code: "LD", name: "Lakshadweep", capital: "Kavaratti", region: "south" },
  { code: "MP", name: "Madhya Pradesh", capital: "Bhopal", region: "central" },
  { code: "MH", name: "Maharashtra", capital: "Mumbai", region: "west" },
  { code: "MN", name: "Manipur", capital: "Imphal", region: "northeast" },
  { code: "ML", name: "Meghalaya", capital: "Shillong", region: "northeast" },
  { code: "MZ", name: "Mizoram", capital: "Aizawl", region: "northeast" },
  { code: "NL", name: "Nagaland", capital: "Kohima", region: "northeast" },
  { code: "OD", name: "Odisha", capital: "Bhubaneswar", region: "east" },
  { code: "PY", name: "Puducherry", capital: "Puducherry", region: "south" },
  { code: "PB", name: "Punjab", capital: "Chandigarh", region: "north" },
  { code: "RJ", name: "Rajasthan", capital: "Jaipur", region: "north" },
  { code: "SK", name: "Sikkim", capital: "Gangtok", region: "northeast" },
  { code: "TN", name: "Tamil Nadu", capital: "Chennai", region: "south" },
  { code: "TS", name: "Telangana", capital: "Hyderabad", region: "south" },
  { code: "TR", name: "Tripura", capital: "Agartala", region: "northeast" },
  { code: "UP", name: "Uttar Pradesh", capital: "Lucknow", region: "north" },
  { code: "UK", name: "Uttarakhand", capital: "Dehradun", region: "north" },
  { code: "WB", name: "West Bengal", capital: "Kolkata", region: "east" },
];

/** Query param key constants to avoid magic strings */
export const QUERY_KEYS = {
  ALERTS: "alerts",
  ALERT_DETAIL: "alert-detail",
  WEATHER: "weather",
  RIVERS: "rivers",
  EARTHQUAKES: "earthquakes",
  FIRES: "fires",
  INFRASTRUCTURE: "infrastructure",
  CROWD_REPORTS: "crowd-reports",
  ANALYTICS: "analytics",
  USER: "user",
} as const;

/** Polling intervals for live data (ms) */
export const POLL_INTERVALS = {
  ALERTS: 30_000,
  WEATHER: 5 * 60_000,
  RIVERS: 15 * 60_000,
  EARTHQUAKES: 60_000,
  FIRES: 10 * 60_000,
} as const;

/** India's bounding box for map constraints */
export const INDIA_BOUNDS = {
  north: 37.6,
  south: 6.7,
  east: 97.4,
  west: 68.1,
  center: [20.5937, 78.9629] as [number, number],
  defaultZoom: 5,
} as const;

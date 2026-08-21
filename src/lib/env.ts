// ─────────────────────────────────────────────────────────────────────────────
// Environment configuration
// ─────────────────────────────────────────────────────────────────────────────

export const env = {
  appName: import.meta.env.VITE_APP_NAME ?? "India Hazard Intelligence",
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1",
  mapTileUrl:
    import.meta.env.VITE_MAP_TILE_URL ??
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  enableMockData: import.meta.env.VITE_ENABLE_MOCK_DATA === "true",
  logLevel: (import.meta.env.VITE_LOG_LEVEL ?? "info") as
    | "debug"
    | "info"
    | "warn"
    | "error",
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const;

export type Env = typeof env;

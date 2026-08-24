import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import type { User, ThemeMode } from "@/types";

// ─────────────────────────────────────────────────────────────────────────────
// Auth Store
// ─────────────────────────────────────────────────────────────────────────────

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        isAuthenticated: false,
        isLoading: false,

        setUser: (user) =>
          set({ user, isAuthenticated: user !== null }, false, "setUser"),

        setLoading: (isLoading) =>
          set({ isLoading }, false, "setLoading"),

        logout: () => {
          localStorage.removeItem("ihi_access_token");
          localStorage.removeItem("rakshak_demo_access");
          localStorage.removeItem("rakshak_intro_completed");
          set({ user: null, isAuthenticated: false }, false, "logout");
        },
      }),
      {
        name: "ihi-auth",
        partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
      },
    ),
    { name: "AuthStore" },
  ),
);

// ─────────────────────────────────────────────────────────────────────────────
// UI / App Store
// ─────────────────────────────────────────────────────────────────────────────

interface UiState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  sidebarMobileOpen: boolean;
  crisisCrewOpen: boolean;
  emergencySosOpen: boolean;
  helpGuideOpen: boolean;
  simpleMode: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleSidebar: () => void;
  setSidebarMobileOpen: (open: boolean) => void;
  setCrisisCrewOpen: (open: boolean) => void;
  setEmergencySosOpen: (open: boolean) => void;
  setHelpGuideOpen: (open: boolean) => void;
  setSimpleMode: (simple: boolean) => void;
  toggleSimpleMode: () => void;
}

export const useUiStore = create<UiState>()(
  devtools(
    persist(
      (set) => ({
        theme: "dark",
        sidebarCollapsed: false,
        sidebarMobileOpen: false,
        crisisCrewOpen: false,
        emergencySosOpen: false,
        helpGuideOpen: false,
        simpleMode: false,

        setTheme: (theme) => set({ theme }, false, "setTheme"),

        toggleSidebar: () =>
          set(
            (state) => ({ sidebarCollapsed: !state.sidebarCollapsed }),
            false,
            "toggleSidebar",
          ),

        setSidebarMobileOpen: (sidebarMobileOpen) =>
          set({ sidebarMobileOpen }, false, "setSidebarMobileOpen"),

        setCrisisCrewOpen: (crisisCrewOpen) =>
          set({ crisisCrewOpen }, false, "setCrisisCrewOpen"),

        setEmergencySosOpen: (emergencySosOpen) =>
          set({ emergencySosOpen }, false, "setEmergencySosOpen"),

        setHelpGuideOpen: (helpGuideOpen) =>
          set({ helpGuideOpen }, false, "setHelpGuideOpen"),

        setSimpleMode: (simpleMode) =>
          set({ simpleMode }, false, "setSimpleMode"),

        toggleSimpleMode: () =>
          set((state) => ({ simpleMode: !state.simpleMode }), false, "toggleSimpleMode"),
      }),
      {
        name: "ihi-ui",
        partialize: (state) => ({
          theme: state.theme,
          sidebarCollapsed: state.sidebarCollapsed,
          simpleMode: state.simpleMode,
        }),
      },
    ),
    { name: "UiStore" },
  ),
);

// ─────────────────────────────────────────────────────────────────────────────
// Map Store
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Alerts Store
// ─────────────────────────────────────────────────────────────────────────────

import type { SeverityLevel, HazardType } from "@/types";

interface AlertFilters {
  severity: SeverityLevel[];
  hazardType: HazardType[];
  state: string[];
  status: string[];
}

interface AlertsState {
  filters: AlertFilters;
  searchQuery: string;
  setFilters: (filters: Partial<AlertFilters>) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

const defaultFilters: AlertFilters = {
  severity: [],
  hazardType: [],
  state: [],
  status: [],
};

export const useAlertsStore = create<AlertsState>()(
  devtools(
    (set) => ({
      filters: defaultFilters,
      searchQuery: "",

      setFilters: (partial) =>
        set(
          (state) => ({ filters: { ...state.filters, ...partial } }),
          false,
          "setFilters",
        ),

      setSearchQuery: (searchQuery) =>
        set({ searchQuery }, false, "setSearchQuery"),

      resetFilters: () =>
        set({ filters: defaultFilters, searchQuery: "" }, false, "resetFilters"),
    }),
    { name: "AlertsStore" },
  ),
);

// ─────────────────────────────────────────────────────────────────────────────
// Location Store & Voice Store
// ─────────────────────────────────────────────────────────────────────────────
export * from "./locationStore";
export * from "./voiceStore";



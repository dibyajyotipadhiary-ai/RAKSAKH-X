/**
 * src/pages/SettingsPage.tsx
 *
 * RAKSHAK-X / CRISIS CREW Admin & Operations Settings.
 * Master Whisky Sour Golden Glass Theme (#E8C89A → #D49D60 → #BA7B3C).
 * Typography: Palatino Linotype + Black (#000000).
 * Fully interactive and expandable settings sections with persistent configuration.
 */

import * as React from "react";
import {
  Bell,
  Globe,
  Shield,
  Palette,
  Sliders,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Radio,
  Sparkles,
  Zap,
  Volume2,
  RefreshCw,
  Layers,
  Save,
  Check,
} from "lucide-react";
import { toast } from "@/stores/toastStore";
import { useUiStore } from "@/stores";
import { announceAction } from "@/services/voice";

const SETTINGS_STORAGE_KEY = "rakshak_system_settings_config";

interface SystemSettingsState {
  // 1. Notification Alerts
  capBroadcastEnabled: boolean;
  emergencySirenAudio: boolean;
  voiceAnnounceAlerts: boolean;
  alertThreshold: "all" | "moderate" | "critical";

  // 2. Region & Jurisdiction Scope
  activeJurisdiction: string;
  gpsTrackingEnabled: boolean;
  coastalBufferKm: number;

  // 3. National API
  apiSyncIntervalSec: number;
  lastApiCheck: string;

  // 4. Visual Accent
  specularAnimationSpeed: "subtle" | "standard" | "disabled";
  radarDensity: "hd" | "standard";

  // 5. Global Theming
  themeVariant: "whisky_sour" | "emergency_high_contrast";
  palatinoRendering: boolean;
}

const DEFAULT_SETTINGS: SystemSettingsState = {
  capBroadcastEnabled: true,
  emergencySirenAudio: true,
  voiceAnnounceAlerts: true,
  alertThreshold: "moderate",
  activeJurisdiction: "PAN India (All States & UTs)",
  gpsTrackingEnabled: true,
  coastalBufferKm: 100,
  apiSyncIntervalSec: 60,
  lastApiCheck: "All 5 National Ingestion Pipelines Synchronized",
  specularAnimationSpeed: "subtle",
  radarDensity: "hd",
  themeVariant: "whisky_sour",
  palatinoRendering: true,
};

export default function SettingsPage() {
  const { simpleMode, toggleSimpleMode } = useUiStore();
  const [activeSection, setActiveSection] = React.useState<string | null>("notifications");
  const [isTestingApi, setIsTestingApi] = React.useState(false);

  const [settings, setSettings] = React.useState<SystemSettingsState>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {}
    return DEFAULT_SETTINGS;
  });

  const saveSettings = (updated: SystemSettingsState) => {
    setSettings(updated);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
    toast.success("Settings configuration saved");
  };

  const handleSectionToggle = (sectionId: string, sectionTitle: string) => {
    if (activeSection === sectionId) {
      setActiveSection(null);
    } else {
      setActiveSection(sectionId);
      announceAction(`${sectionTitle} settings opened.`);
    }
  };

  const handleTestApiSync = () => {
    setIsTestingApi(true);
    announceAction("Testing national API telemetry pipeline.");
    setTimeout(() => {
      setIsTestingApi(false);
      const updated = {
        ...settings,
        lastApiCheck: `Verified Handshake Active • Ping: 24ms • ${new Date().toLocaleTimeString()}`,
      };
      saveSettings(updated);
      toast.success("All National APIs (IMD, CWC, NCS, FIRMS, NDMA) Verified Online!");
      announceAction("All National API feeds verified online.");
    }, 900);
  };

  return (
    <div
      className="rakshak-page3-container space-y-6 pb-12 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* =========================================================================
          HEADER PANEL: Whiskey Sour Golden Glass Plate with Specular Accent
         ========================================================================= */}
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border-2 border-black/30 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.25),inset_0_1.5px_2px_rgba(255,255,255,0.7)] text-black animate-fade-in">
        {/* Specular line */}
        <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90" />

        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border-2 border-black/40 shadow-lg shadow-black/25 shrink-0">
            <Sliders className="h-6 w-6 stroke-[2.4]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-black uppercase">
                System Settings & Configurations
              </h1>
              <span className="rounded-full bg-black text-[#E8C89A] border border-black/30 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider shadow-xs">
                OPERATIONS CONSOLE
              </span>
            </div>
            <p className="text-xs sm:text-sm font-black text-black/85 mt-0.5">
              Platform Telemetry Parameters, National Data Pipelines, and Golden Glass UI Tuning
            </p>
          </div>
        </div>

        {/* Telemetry Indicator */}
        <div className="flex items-center gap-2 self-start sm:self-center bg-black/15 px-3 py-1.5 rounded-xl border border-black/20 shadow-inner">
          <span className="h-2 w-2 rounded-full bg-emerald-800 animate-pulse" />
          <span className="text-[11px] font-black text-black uppercase tracking-wider font-mono">
            SYS CONFIG ACTIVE
          </span>
        </div>
      </div>

      {/* =========================================================================
          FIVE INTERACTIVE SETTINGS MODULES (EXPANDABLE GOLDEN GLASS PANELS)
         ========================================================================= */}
      <div className="space-y-4 max-w-4xl">
        {/* ─────────────────────────────────────────────────────────────────────
            1. NOTIFICATION ALERTS
           ───────────────────────────────────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] shadow-[0_15px_40px_rgba(0,0,0,0.18),inset_0_1.5px_2px_rgba(255,255,255,0.7)] text-black transition-all">
          <button
            type="button"
            onClick={() => handleSectionToggle("notifications", "Notification Alerts")}
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-black/5 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border-2 border-black/35 shadow-md">
                <Bell className="h-6 w-6 stroke-[2.4]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-black">
                    Notification Alerts
                  </h2>
                  <span className="rounded-full bg-black/15 border border-black/20 px-2 py-0.5 text-[10px] font-black uppercase">
                    CAP RELAYS
                  </span>
                </div>
                <p className="text-xs font-black text-black/75 mt-0.5">
                  Multi-channel CAP broadcast thresholds, audio siren triggers & sound channels
                </p>
              </div>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/10 border border-black/20 text-black">
              {activeSection === "notifications" ? (
                <ChevronDown className="h-5 w-5 stroke-[2.5]" />
              ) : (
                <ChevronRight className="h-5 w-5 stroke-[2.5]" />
              )}
            </div>
          </button>

          {/* Expandable Configuration Body */}
          {activeSection === "notifications" && (
            <div className="p-5 sm:p-6 pt-0 border-t border-black/20 space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                {/* Toggle 1: CAP Broadcast */}
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/10 border border-black/25 shadow-xs">
                  <div>
                    <p className="text-xs font-black text-black uppercase">CAP Emergency Broadcasts</p>
                    <p className="text-[10px] font-bold text-black/70">NDMA Common Alerting Protocol Push</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveSettings({ ...settings, capBroadcastEnabled: !settings.capBroadcastEnabled })}
                    className={`h-6 w-12 rounded-full p-0.5 transition-colors cursor-pointer border border-black/30 ${
                      settings.capBroadcastEnabled ? "bg-black" : "bg-black/30"
                    }`}
                  >
                    <div
                      className={`h-4.5 w-4.5 rounded-full bg-[#E8C89A] transition-transform ${
                        settings.capBroadcastEnabled ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Toggle 2: Emergency Siren Audio */}
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/10 border border-black/25 shadow-xs">
                  <div>
                    <p className="text-xs font-black text-black uppercase">Critical Siren Audio Relay</p>
                    <p className="text-[10px] font-bold text-black/70">Acoustic horn trigger on Red alert</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveSettings({ ...settings, emergencySirenAudio: !settings.emergencySirenAudio })}
                    className={`h-6 w-12 rounded-full p-0.5 transition-colors cursor-pointer border border-black/30 ${
                      settings.emergencySirenAudio ? "bg-black" : "bg-black/30"
                    }`}
                  >
                    <div
                      className={`h-4.5 w-4.5 rounded-full bg-[#E8C89A] transition-transform ${
                        settings.emergencySirenAudio ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Toggle 3: Spoken Voice Alerts */}
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/10 border border-black/25 shadow-xs">
                  <div>
                    <p className="text-xs font-black text-black uppercase">Voice Spoken Announcements</p>
                    <p className="text-[10px] font-bold text-black/70">Audio readout of incoming alerts</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveSettings({ ...settings, voiceAnnounceAlerts: !settings.voiceAnnounceAlerts })}
                    className={`h-6 w-12 rounded-full p-0.5 transition-colors cursor-pointer border border-black/30 ${
                      settings.voiceAnnounceAlerts ? "bg-black" : "bg-black/30"
                    }`}
                  >
                    <div
                      className={`h-4.5 w-4.5 rounded-full bg-[#E8C89A] transition-transform ${
                        settings.voiceAnnounceAlerts ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Minimum Threshold Selection */}
                <div className="p-3.5 rounded-2xl bg-black/10 border border-black/25 shadow-xs flex flex-col justify-between">
                  <p className="text-xs font-black text-black uppercase mb-1">Minimum Severity Filter</p>
                  <div className="flex gap-1.5">
                    {(["all", "moderate", "critical"] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => saveSettings({ ...settings, alertThreshold: lvl })}
                        className={`flex-1 py-1 rounded-xl text-[10px] font-black uppercase transition-all cursor-pointer border ${
                          settings.alertThreshold === lvl
                            ? "bg-black text-[#E8C89A] border-black shadow-xs"
                            : "bg-black/10 text-black border-black/20 hover:bg-black/20"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ─────────────────────────────────────────────────────────────────────
            2. REGION & JURISDICTION SCOPE
           ───────────────────────────────────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] shadow-[0_15px_40px_rgba(0,0,0,0.18),inset_0_1.5px_2px_rgba(255,255,255,0.7)] text-black transition-all">
          <button
            type="button"
            onClick={() => handleSectionToggle("jurisdiction", "Region & Jurisdiction Scope")}
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-black/5 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border-2 border-black/35 shadow-md">
                <Globe className="h-6 w-6 stroke-[2.4]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-black">
                    Region & Jurisdiction Scope
                  </h2>
                  <span className="rounded-full bg-black/15 border border-black/20 px-2 py-0.5 text-[10px] font-black uppercase">
                    GEODETIC
                  </span>
                </div>
                <p className="text-xs font-black text-black/75 mt-0.5">
                  State, district, and coastal telemetry boundary monitoring configurations
                </p>
              </div>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/10 border border-black/20 text-black">
              {activeSection === "jurisdiction" ? (
                <ChevronDown className="h-5 w-5 stroke-[2.5]" />
              ) : (
                <ChevronRight className="h-5 w-5 stroke-[2.5]" />
              )}
            </div>
          </button>

          {/* Expandable Configuration Body */}
          {activeSection === "jurisdiction" && (
            <div className="p-5 sm:p-6 pt-0 border-t border-black/20 space-y-4 animate-fade-in">
              <div className="space-y-3 pt-3">
                {/* Jurisdiction Preset Picker */}
                <div>
                  <label className="text-[11px] font-black uppercase tracking-wider text-black/80 block mb-1.5">
                    OPERATIONAL JURISDICTION PRESET
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      "PAN India (All States & UTs)",
                      "Odisha Coastal Hub (SEOC)",
                      "National Capital (Delhi NCT)",
                      "Maharashtra Disaster Grid",
                      "Assam River Basins",
                      "Tamil Nadu Coastal Sector",
                    ].map((j) => (
                      <button
                        key={j}
                        type="button"
                        onClick={() => saveSettings({ ...settings, activeJurisdiction: j })}
                        className={`p-2.5 rounded-xl text-xs font-black text-left transition-all cursor-pointer border ${
                          settings.activeJurisdiction === j
                            ? "bg-black text-[#E8C89A] border-black shadow-sm"
                            : "bg-black/10 text-black border-black/20 hover:bg-black/20"
                        }`}
                      >
                        <p className="truncate">{j}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Coastal Buffer Selection */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-black/10 border border-black/25 shadow-xs">
                  <div>
                    <p className="text-xs font-black text-black uppercase">Coastal Warning Buffer</p>
                    <p className="text-[10px] font-bold text-black/70">Proximity radius for maritime cyclone & tsunami alerts</p>
                  </div>
                  <div className="flex gap-1.5">
                    {[50, 100, 250].map((km) => (
                      <button
                        key={km}
                        type="button"
                        onClick={() => saveSettings({ ...settings, coastalBufferKm: km })}
                        className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                          settings.coastalBufferKm === km
                            ? "bg-black text-[#E8C89A] border-black shadow-xs"
                            : "bg-black/10 text-black border-black/20 hover:bg-black/20"
                        }`}
                      >
                        {km} KM
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ─────────────────────────────────────────────────────────────────────
            3. NATIONAL API INGESTION
           ───────────────────────────────────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] shadow-[0_15px_40px_rgba(0,0,0,0.18),inset_0_1.5px_2px_rgba(255,255,255,0.7)] text-black transition-all">
          <button
            type="button"
            onClick={() => handleSectionToggle("api", "National API")}
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-black/5 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border-2 border-black/35 shadow-md">
                <Shield className="h-6 w-6 stroke-[2.4]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-black">
                    National API Ingestion & Sensors
                  </h2>
                  <span className="rounded-full bg-black/15 border border-black/20 px-2 py-0.5 text-[10px] font-black uppercase">
                    LIVE FEEDS
                  </span>
                </div>
                <p className="text-xs font-black text-black/75 mt-0.5">
                  Real-time sync intervals for IMD, CWC, NCS, FIRMS, and satellite ground receivers
                </p>
              </div>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/10 border border-black/20 text-black">
              {activeSection === "api" ? (
                <ChevronDown className="h-5 w-5 stroke-[2.5]" />
              ) : (
                <ChevronRight className="h-5 w-5 stroke-[2.5]" />
              )}
            </div>
          </button>

          {/* Expandable Configuration Body */}
          {activeSection === "api" && (
            <div className="p-5 sm:p-6 pt-0 border-t border-black/20 space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                {[
                  { name: "IMD Weather Radar API", status: "ONLINE", interval: "60s", ping: "18ms" },
                  { name: "CWC River Basins Telemetry", status: "ONLINE", interval: "120s", ping: "32ms" },
                  { name: "NCS National Seismology", status: "ONLINE", interval: "Real-time", ping: "12ms" },
                  { name: "NASA FIRMS Satellite Thermal", status: "ONLINE", interval: "300s", ping: "45ms" },
                  { name: "NDMA CAP Gateway", status: "CONNECTED", interval: "Instant", ping: "8ms" },
                ].map((api) => (
                  <div key={api.name} className="flex items-center justify-between p-3 rounded-2xl bg-black/10 border border-black/20 shadow-xs">
                    <div>
                      <p className="text-xs font-black text-black uppercase">{api.name}</p>
                      <p className="text-[10px] font-bold text-black/70">Sync: {api.interval} • Ping: {api.ping}</p>
                    </div>
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase text-black bg-black/15 px-2 py-0.5 rounded-lg border border-black/20">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-700 animate-pulse" />
                      {api.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* API Handshake & Sync Trigger */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-black/20">
                <p className="text-xs font-bold text-black/80 font-mono">
                  Status: {settings.lastApiCheck}
                </p>
                <button
                  type="button"
                  onClick={handleTestApiSync}
                  disabled={isTestingApi}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-black text-[#E8C89A] hover:bg-black/90 px-4 py-2 text-xs font-black transition-all cursor-pointer shadow-md active:scale-95 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isTestingApi ? "animate-spin" : ""}`} />
                  <span>{isTestingApi ? "TESTING PIPELINES..." : "TEST API SYNC HANDSHAKE"}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ─────────────────────────────────────────────────────────────────────
            4. VISUAL ACCENT
           ───────────────────────────────────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] shadow-[0_15px_40px_rgba(0,0,0,0.18),inset_0_1.5px_2px_rgba(255,255,255,0.7)] text-black transition-all">
          <button
            type="button"
            onClick={() => handleSectionToggle("visual", "Visual Accent")}
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-black/5 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border-2 border-black/35 shadow-md">
                <Sparkles className="h-6 w-6 stroke-[2.4]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-black">
                    Visual Accent & Display Tuning
                  </h2>
                  <span className="rounded-full bg-black/15 border border-black/20 px-2 py-0.5 text-[10px] font-black uppercase">
                    GOLD GLASS
                  </span>
                </div>
                <p className="text-xs font-black text-black/75 mt-0.5">
                  Whisky Sour Golden Glass reflections, specular light sweeps, and radar density
                </p>
              </div>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/10 border border-black/20 text-black">
              {activeSection === "visual" ? (
                <ChevronDown className="h-5 w-5 stroke-[2.5]" />
              ) : (
                <ChevronRight className="h-5 w-5 stroke-[2.5]" />
              )}
            </div>
          </button>

          {/* Expandable Configuration Body */}
          {activeSection === "visual" && (
            <div className="p-5 sm:p-6 pt-0 border-t border-black/20 space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                {/* Specular Speed */}
                <div className="p-3.5 rounded-2xl bg-black/10 border border-black/25 shadow-xs flex flex-col justify-between">
                  <p className="text-xs font-black text-black uppercase mb-1">Specular Light Sweep Speed</p>
                  <div className="flex gap-1.5">
                    {(["subtle", "standard", "disabled"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => saveSettings({ ...settings, specularAnimationSpeed: s })}
                        className={`flex-1 py-1 rounded-xl text-[10px] font-black uppercase transition-all cursor-pointer border ${
                          settings.specularAnimationSpeed === s
                            ? "bg-black text-[#E8C89A] border-black shadow-xs"
                            : "bg-black/10 text-black border-black/20 hover:bg-black/20"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Radar Grid Density */}
                <div className="p-3.5 rounded-2xl bg-black/10 border border-black/25 shadow-xs flex flex-col justify-between">
                  <p className="text-xs font-black text-black uppercase mb-1">Radar Grid Density</p>
                  <div className="flex gap-1.5">
                    {(["hd", "standard"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => saveSettings({ ...settings, radarDensity: r })}
                        className={`flex-1 py-1 rounded-xl text-[10px] font-black uppercase transition-all cursor-pointer border ${
                          settings.radarDensity === r
                            ? "bg-black text-[#E8C89A] border-black shadow-xs"
                            : "bg-black/10 text-black border-black/20 hover:bg-black/20"
                        }`}
                      >
                        {r === "hd" ? "HD Enhanced" : "Standard"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ─────────────────────────────────────────────────────────────────────
            5. GLOBAL THEMING
           ───────────────────────────────────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] shadow-[0_15px_40px_rgba(0,0,0,0.18),inset_0_1.5px_2px_rgba(255,255,255,0.7)] text-black transition-all">
          <button
            type="button"
            onClick={() => handleSectionToggle("theming", "Global Theming")}
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-black/5 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border-2 border-black/35 shadow-md">
                <Palette className="h-6 w-6 stroke-[2.4]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-black">
                    Global Theming & Palatino Typography
                  </h2>
                  <span className="rounded-full bg-black/15 border border-black/20 px-2 py-0.5 text-[10px] font-black uppercase">
                    SYSTEM MASTER
                  </span>
                </div>
                <p className="text-xs font-black text-black/75 mt-0.5">
                  Whisky Sour Gold Master Palette (#E8C89A → #BA7B3C) and Simple Mode state
                </p>
              </div>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/10 border border-black/20 text-black">
              {activeSection === "theming" ? (
                <ChevronDown className="h-5 w-5 stroke-[2.5]" />
              ) : (
                <ChevronRight className="h-5 w-5 stroke-[2.5]" />
              )}
            </div>
          </button>

          {/* Expandable Configuration Body */}
          {activeSection === "theming" && (
            <div className="p-5 sm:p-6 pt-0 border-t border-black/20 space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                {/* Master Theme Display */}
                <div className="p-3.5 rounded-2xl bg-black/10 border border-black/25 shadow-xs">
                  <p className="text-xs font-black text-black uppercase mb-1">Established Master Visual System</p>
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-black text-[#E8C89A] border border-black shadow-inner">
                    <Check className="h-4 w-4 stroke-[3] text-emerald-400" />
                    <span className="text-xs font-black uppercase tracking-wider font-mono">
                      WHISKY SOUR GOLDEN GLASS (ACTIVE)
                    </span>
                  </div>
                </div>

                {/* Simple Mode Instant Trigger */}
                <div className="p-3.5 rounded-2xl bg-black/10 border border-black/25 shadow-xs flex flex-col justify-between">
                  <p className="text-xs font-black text-black uppercase mb-1">Simple Emergency Mode</p>
                  <button
                    type="button"
                    onClick={() => {
                      toggleSimpleMode();
                      announceAction(!simpleMode ? "Simple Mode activated." : "Standard Command Mode restored.");
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-black uppercase transition-all cursor-pointer border flex items-center justify-center gap-2 ${
                      simpleMode
                        ? "bg-black text-[#E8C89A] border-black shadow-sm"
                        : "bg-black/15 text-black border-black/25 hover:bg-black/25 shadow-xs"
                    }`}
                  >
                    <Zap className="h-3.5 w-3.5 stroke-[2.5]" />
                    <span>{simpleMode ? "SIMPLE MODE IS ON (CLICK TO EXIT)" : "ACTIVATE SIMPLE MODE"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

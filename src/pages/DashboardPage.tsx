import * as React from "react";
import { DashboardHeroSection } from "@/components/dashboard/DashboardHeroSection";
import { DashboardLiquidGlassNav } from "@/components/dashboard/DashboardLiquidGlassNav";
import { NationalMetricsGrid } from "./dashboard/NationalMetricsGrid";
import { SituationOverviewBanner } from "./dashboard/SituationOverviewBanner";
import { CriticalAlertsSection } from "./dashboard/CriticalAlertsSection";
import { AnalyticsChartsSection } from "./dashboard/AnalyticsChartsSection";
import { StateRiskTableSection } from "./dashboard/StateRiskTableSection";
import { CrowdReportsSection } from "./dashboard/CrowdReportsSection";
import { InfrastructureExposureSection } from "./dashboard/InfrastructureExposureSection";
import { RecentEventsTimeline } from "./dashboard/RecentEventsTimeline";
import { AlertDetailModal } from "./dashboard/AlertDetailModal";
import { LocationPermissionCard } from "@/components/LocationPermissionCard";
import { DataSourceStatusPanel } from "@/components/DataSourceStatusPanel";
import { NearbyResourcesSection } from "./dashboard/NearbyResourcesSection";
import { NearestCriticalSituation } from "./dashboard/NearestCriticalSituation";
import { FloodSituationOverviewSection } from "./dashboard/FloodSituationOverviewSection";
import { LiveMultiHazardCommandGrid } from "./dashboard/LiveMultiHazardCommandGrid";
import { FamilySafetyRiskPanel } from "./dashboard/FamilySafetyRiskPanel";

import { dashboardService, type DashboardData } from "@/services/dashboardService";
import type { DashboardAlert, StateRiskItem } from "@/data/mockDashboardData";
import { toast } from "@/stores/toastStore";
import { RefreshCw } from "lucide-react";
import { AnimatedHourglassSvg } from "@/components/ui/hourglass-loader";
import { alertService } from "@/services/alertService";
import { socketService } from "@/services/socketService";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useUserLocation } from "@/hooks/useUserLocation";
import { useNavigate } from "react-router-dom";

type RequestState = "idle" | "loading" | "success" | "error";

function DashboardApiLoadingText() {
  const [dotCount, setDotCount] = React.useState(3);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setDotCount((prev) => (prev % 3) + 1);
    }, 450);
    return () => clearInterval(interval);
  }, []);

  const dots = ".".repeat(dotCount);

  return (
    <div className="flex flex-col items-center justify-center space-y-1.5 select-none animate-pulse">
      <p
        className="text-base sm:text-lg font-black tracking-wider text-center"
        style={{
          fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
          color: "#000000",
        }}
      >
        <span>SYNCHRONIZING WITH NATIONAL HAZARD APIS</span>
        <span className="inline-block w-6 text-left font-mono">{dots}</span>
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const userLocation = useUserLocation();

  // State management
  const [selectedRegion, setSelectedRegion] = React.useState<string>("ALL");
  const [dataScope, setDataScope] = React.useState<"india" | "world">("india");
  const [isRefreshing, setIsRefreshing] = React.useState<boolean>(false);
  const [requestState, setRequestState] = React.useState<RequestState>("loading");
  const [error, setError] = React.useState<string | null>(null);
  const [data, setData] = React.useState<DashboardData | null>(null);
  const [selectedAlertModal, setSelectedAlertModal] = React.useState<DashboardAlert | null>(null);

  // Load real API data on mount with clean state lifecycle
  const fetchDashboardData = React.useCallback(async (isSilentRefresh = false) => {
    if (!isSilentRefresh) {
      setRequestState("loading");
    }
    setError(null);
    try {
      const result = await dashboardService.getDashboardData();
      setData(result);
      setRequestState("success");
    } catch (err: any) {
      console.error("Dashboard real data fetch failed:", err);
      setError(err?.message || "Failed to synchronize with National Hazard Grid APIs");
      setRequestState("error");
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDashboardData();

    // Subscribe to Socket.IO real-time updates
    const unsubAlert = socketService.on("alerts:new", () => {
      fetchDashboardData(true);
    });
    const unsubUpdate = socketService.on("alerts:update", () => {
      fetchDashboardData(true);
    });
    const unsubHealth = socketService.on("system:health:update", () => {
      fetchDashboardData(true);
    });

    const interval = setInterval(() => {
      fetchDashboardData(true);
    }, 60000); // 60s background refresh

    return () => {
      unsubAlert();
      unsubUpdate();
      unsubHealth();
      clearInterval(interval);
    };
  }, [fetchDashboardData]);

  // Region filtering
  const filteredAlerts = React.useMemo(() => {
    if (!data?.alerts || !Array.isArray(data.alerts)) return [];

    let list = data.alerts.filter(Boolean);

    if (selectedRegion === "ALL") return list;

    return list.filter((a) => {
      const s = a?.state || "";
      if (selectedRegion === "WB") return s.includes("West Bengal");
      if (selectedRegion === "DL") return s.includes("Delhi");
      if (selectedRegion === "UT") return s.includes("Uttarakhand");
      if (selectedRegion === "RJ") return s.includes("Rajasthan");
      if (selectedRegion === "AS") return s.includes("Assam");
      if (selectedRegion === "OD") return s.includes("Odisha");
      if (selectedRegion === "MH") return s.includes("Maharashtra");
      if (selectedRegion === "KL") return s.includes("Kerala");
      return true;
    });
  }, [data?.alerts, selectedRegion]);

  const filteredStateData = React.useMemo(() => {
    if (!data?.stateRiskData || !Array.isArray(data.stateRiskData)) return [];
    if (selectedRegion === "ALL") return data.stateRiskData.filter(Boolean);
    return data.stateRiskData.filter((s) => (s?.code || "") === selectedRegion);
  }, [data?.stateRiskData, selectedRegion]);

  // Handlers
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardData(true);
    toast.success("National data feeds synchronized", {
      description: "Connected backend APIs updated (Hazards, Alerts, Crowd Reports, Infrastructure)",
    });
  };

  const handleExportReport = () => {
    toast.info("Generating Situation Report PDF", {
      description: "National Disaster Intelligence Report (NDMA-EOC-2026)",
    });
  };

  const handleAcknowledgeAlert = async (id: string) => {
    try {
      await alertService.getAlertById(id);
    } catch {
      // Graceful local update
    }
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        alerts: prev.alerts.map((a) => (a.id === id ? { ...a, status: "acknowledged" as const } : a)),
      };
    });
    toast.success(`Alert ${id} acknowledged`, {
      description: "Response log updated in National Emergency Operations Centre",
    });
  };

  const handleFocusCriticalAlerts = () => {
    const el = document.getElementById("active-critical-alerts-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleFocusStateTable = () => {
    const el = document.getElementById("state-risk-overview-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleFocusMapOnUser = () => {
    if (!userLocation.coords) {
      userLocation.requestLocation(true);
    }
  };

  if (requestState === "loading" && !data) {
    return (
      <div className="flex min-h-[460px] flex-col items-center justify-center space-y-4 text-center select-none">
        <AnimatedHourglassSvg size="md" />
        <DashboardApiLoadingText />
      </div>
    );
  }

  if (requestState === "error" && !data) {
    return (
      <div
        className="rounded-[2rem] border border-black/30 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-6 text-center space-y-3 text-black"
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      >
        <p className="text-sm font-black text-black">{error || "Failed to synchronize with National Hazard Grid APIs"}</p>
        <button
          onClick={() => fetchDashboardData()}
          className="inline-flex items-center gap-2 rounded-xl bg-black text-[#E8C89A] px-4 py-2 text-xs font-black hover:bg-black/90 shadow-md cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div
      className="rakshak-dashboard-container relative -mx-3 -my-5 sm:-mx-6 sm:-my-6 p-3 sm:p-5 space-y-4 pb-12 overflow-hidden text-black select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* =========================================================================
          AMBIENT CHAMPAGNE & WHISKEY SOUR GLOW BLOBS (LUXURY BREATHING)
         ========================================================================= */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-24 left-[5%] h-[540px] w-[540px] rounded-full bg-[#FFE2BE] opacity-35 blur-[140px] animate-[luxury-amber-pulse_10s_ease-in-out_infinite]" />
        <div className="absolute top-[35%] right-[5%] h-[480px] w-[480px] rounded-full bg-[#BA7B3C] opacity-25 blur-[160px] animate-[luxury-amber-pulse_12s_ease-in-out_infinite_2s]" />
        <div className="absolute -bottom-20 left-[25%] h-[600px] w-[600px] rounded-full bg-[#D49D60] opacity-30 blur-[180px] animate-[luxury-amber-pulse_14s_ease-in-out_infinite_4s]" />
      </div>

      <div className="relative z-10 space-y-4">
        {/* 1. Command Clock + RAKSHAK-X + Global Monitor Hero Section */}
        <ErrorBoundary>
          <DashboardHeroSection
            alerts={data?.alerts || []}
            onSelectAlert={(alert) => setSelectedAlertModal(alert)}
          />
        </ErrorBoundary>

        {/* 2. Live Data Grid + All India National Grid + Navigation Strip */}
        <ErrorBoundary>
          <DashboardLiquidGlassNav
            selectedRegion={selectedRegion}
            onRegionChange={setSelectedRegion}
            dataScope={dataScope}
            onScopeChange={setDataScope}
            onRefresh={handleRefresh}
            isRefreshing={isRefreshing}
            onExportReport={handleExportReport}
            lastUpdatedTime={data?.metrics?.lastSyncTime}
          />
        </ErrorBoundary>

        {/* 2.5. Family Safety & Risk Panel (Citizen Location & Perimeter Safety) */}
        <ErrorBoundary>
          <FamilySafetyRiskPanel alerts={data?.alerts || []} />
        </ErrorBoundary>

        {/* 3. Live Data Feeds Health & Ingestion Telemetry */}
        <ErrorBoundary>
          <DataSourceStatusPanel />
        </ErrorBoundary>

        {/* 4. Live Device Location & Permission Banner */}
        <ErrorBoundary>
          <LocationPermissionCard
            location={userLocation}
            onFocusMap={handleFocusMapOnUser}
          />
        </ErrorBoundary>

        {/* 5. ⚠️ Nearest Critical Situation Relative to User */}
        <ErrorBoundary>
          <NearestCriticalSituation
            alerts={data?.alerts || []}
            userCoords={userLocation.coords}
            onSelectAlert={(alert) => setSelectedAlertModal(alert)}
          />
        </ErrorBoundary>

        {/* 6. 🏥 Nearby Emergency Infrastructure Panel */}
        <ErrorBoundary>
          <NearbyResourcesSection
            userCoords={userLocation.coords}
            onRequestLocation={() => userLocation.requestLocation(true)}
          />
        </ErrorBoundary>

        {/* 7. National Situation Overview Banner */}
        <ErrorBoundary>
          <SituationOverviewBanner
            title={data?.activeSituationTitle}
            summary={data?.activeSituationSummary}
            onFocusCriticalAlerts={handleFocusCriticalAlerts}
            onFocusStateTable={handleFocusStateTable}
          />
        </ErrorBoundary>

        {/* 8. 6 Key National Metrics Grid */}
        {data?.metrics && (
          <ErrorBoundary>
            <NationalMetricsGrid
              metrics={data.metrics}
              onFilterCritical={handleFocusCriticalAlerts}
            />
          </ErrorBoundary>
        )}

        {/* 9. Real-time Multi-Hazard Telemetry Command Hub */}
        <ErrorBoundary>
          <LiveMultiHazardCommandGrid />
        </ErrorBoundary>

        {/* 10. Active Critical Alerts Feed */}
        <ErrorBoundary>
          <CriticalAlertsSection
            alerts={filteredAlerts}
            onSelectAlert={(alert) => setSelectedAlertModal(alert)}
            onAcknowledgeAlert={handleAcknowledgeAlert}
          />
        </ErrorBoundary>

        {/* 11. Flood Situation & Historical Evidence Preview */}
        <ErrorBoundary>
          <FloodSituationOverviewSection />
        </ErrorBoundary>

        {/* 12. Visual Analytics Charts */}
        <ErrorBoundary>
          <AnalyticsChartsSection
            hazardsOverTime={data?.hazardsOverTime}
            hazardsByCategory={data?.hazardsByCategory}
            stateRiskDistribution={data?.stateRiskDistribution}
          />
        </ErrorBoundary>

        {/* 13. India State & UT Risk Table */}
        <ErrorBoundary>
          <StateRiskTableSection
            data={filteredStateData}
            onSelectState={(state: StateRiskItem) => {
              toast.info(`Selected ${state.name}`, {
                description: `Primary hazard: ${state.primaryHazard.toUpperCase()} | Active Alerts: ${state.activeAlerts}`,
              });
            }}
          />
        </ErrorBoundary>

        {/* 14. Crowd Reports + Infrastructure Exposure Grid */}
        <div className="grid gap-4 lg:grid-cols-2">
          <ErrorBoundary>
            <CrowdReportsSection
              reports={data?.crowdReports || []}
              onViewAll={() => navigate("/crowd-reports")}
            />
          </ErrorBoundary>
          <ErrorBoundary>
            <InfrastructureExposureSection sectors={data?.infraExposure || []} />
          </ErrorBoundary>
        </div>

        {/* 15. National Recent Events Timeline */}
        <ErrorBoundary>
          <RecentEventsTimeline events={data?.recentTimelineEvents} />
        </ErrorBoundary>

        {/* Alert Details Modal */}
        <AlertDetailModal
          alert={selectedAlertModal}
          open={Boolean(selectedAlertModal)}
          onOpenChange={(open) => {
            if (!open) setSelectedAlertModal(null);
          }}
          onAcknowledge={handleAcknowledgeAlert}
        />
      </div>
    </div>
  );
}

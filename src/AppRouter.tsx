import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { LoadingPage } from "@/components/Loading";

// ─────────────────────────────────────────────────────────────────────────────
// Lazy-loaded pages — code-split per route
// ─────────────────────────────────────────────────────────────────────────────

const LandingPage = lazy(() => import("@/pages/LandingPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const AlertsPage = lazy(() => import("@/pages/AlertsPage"));
const AlertDetailPage = lazy(() => import("@/pages/AlertDetailPage"));
const HazardsPage = lazy(() => import("@/pages/HazardsPage"));
const DisasterSurvivalGuidePage = lazy(() => import("@/pages/DisasterSurvivalGuidePage"));
const WeatherPage = lazy(() => import("@/pages/WeatherPage"));
const RiversPage = lazy(() => import("@/pages/RiversPage"));
const EarthquakesPage = lazy(() => import("@/pages/EarthquakesPage"));
const FiresPage = lazy(() => import("@/pages/FiresPage"));
const InfrastructurePage = lazy(() => import("@/pages/InfrastructurePage"));
const CrowdReportsPage = lazy(() => import("@/pages/CrowdReportsPage"));
const FloodHistoryPage = lazy(() => import("@/pages/FloodHistoryPage"));
const AnalyticsPage = lazy(() => import("@/pages/AnalyticsPage"));
const SimulatorPage = lazy(() => import("@/pages/SimulatorPage"));
const ReliefInventoryPage = lazy(() => import("@/pages/ReliefInventoryPage"));
const AuthoritiesPage = lazy(() => import("@/pages/AuthoritiesPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const LiveMapPage = lazy(() => import("@/pages/LiveMapPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const ResourceDeploymentPage = lazy(() => import("@/pages/ResourceDeploymentPage"));
const RescueTeamDispatchPage = lazy(() => import("@/pages/RescueTeamDispatchPage"));
const ShelterCapacityPage = lazy(() => import("@/pages/ShelterCapacityPage"));
const RakshakIntroAuth = lazy(() =>
  import("@/components/intro/RakshakIntroAuth").then((m) => ({ default: m.RakshakIntroAuth }))
);

// ─────────────────────────────────────────────────────────────────────────────
// Router component
// ─────────────────────────────────────────────────────────────────────────────

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingPage message="Loading page…" />}>
      <Routes>
        {/* Startup Entry — RAKSHAK-X Intro & Authentication Experience */}
        <Route path="/" element={<RakshakIntroAuth />} />
        <Route path="/intro" element={<RakshakIntroAuth />} />
        <Route path="/login" element={<RakshakIntroAuth />} />

        {/* App routes — wrapped in AppLayout */}
        <Route
          path="/dashboard"
          element={
            <AppLayout>
              <DashboardPage />
            </AppLayout>
          }
        />
        <Route
          path="/live-map"
          element={
            <AppLayout>
              <LiveMapPage />
            </AppLayout>
          }
        />
        <Route
          path="/alerts"
          element={
            <AppLayout>
              <AlertsPage />
            </AppLayout>
          }
        />
        <Route
          path="/alerts/:id"
          element={
            <AppLayout>
              <AlertDetailPage />
            </AppLayout>
          }
        />
        <Route
          path="/hazards"
          element={
            <AppLayout>
              <HazardsPage />
            </AppLayout>
          }
        />
        <Route
          path="/survival-guide"
          element={
            <AppLayout>
              <DisasterSurvivalGuidePage />
            </AppLayout>
          }
        />
        <Route
          path="/weather"
          element={
            <AppLayout>
              <WeatherPage />
            </AppLayout>
          }
        />
        <Route
          path="/rivers"
          element={
            <AppLayout>
              <RiversPage />
            </AppLayout>
          }
        />
        <Route
          path="/earthquakes"
          element={
            <AppLayout>
              <EarthquakesPage />
            </AppLayout>
          }
        />
        <Route
          path="/fires"
          element={
            <AppLayout>
              <FiresPage />
            </AppLayout>
          }
        />
        <Route
          path="/infrastructure"
          element={
            <AppLayout>
              <InfrastructurePage />
            </AppLayout>
          }
        />
        <Route
          path="/shelters"
          element={
            <AppLayout>
              <ShelterCapacityPage />
            </AppLayout>
          }
        />
        <Route
          path="/crowd-reports"
          element={
            <AppLayout>
              <CrowdReportsPage />
            </AppLayout>
          }
        />
        <Route
          path="/resources"
          element={
            <AppLayout>
              <ResourceDeploymentPage />
            </AppLayout>
          }
        />
        <Route
          path="/rescue-dispatch"
          element={
            <AppLayout>
              <RescueTeamDispatchPage />
            </AppLayout>
          }
        />
        <Route
          path="/flood-history"
          element={
            <AppLayout>
              <FloodHistoryPage />
            </AppLayout>
          }
        />
        <Route
          path="/analytics"
          element={
            <AppLayout>
              <AnalyticsPage />
            </AppLayout>
          }
        />
        <Route
          path="/simulator"
          element={
            <AppLayout>
              <SimulatorPage />
            </AppLayout>
          }
        />
        <Route
          path="/relief-inventory"
          element={
            <AppLayout>
              <ReliefInventoryPage />
            </AppLayout>
          }
        />
        <Route
          path="/authorities"
          element={
            <AppLayout>
              <AuthoritiesPage />
            </AppLayout>
          }
        />
        <Route
          path="/settings"
          element={
            <AppLayout>
              <SettingsPage />
            </AppLayout>
          }
        />
        <Route
          path="/profile"
          element={
            <AppLayout>
              <ProfilePage />
            </AppLayout>
          }
        />

        {/* Redirect unknown routes */}
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  );
}

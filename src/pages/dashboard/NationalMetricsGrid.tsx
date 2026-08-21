import * as React from "react";
import {
  Bell, ShieldAlert, MapPin, Users, CheckCircle, Database,
} from "lucide-react";
import { StatCard } from "@/components/ui/card";
import type { NationalMetrics } from "@/data/mockDashboardData";

interface NationalMetricsGridProps {
  metrics?: Partial<NationalMetrics> | null;
  onFilterCritical?: () => void;
}

export function NationalMetricsGrid({ metrics, onFilterCritical }: NationalMetricsGridProps) {
  const activeAlerts = metrics?.activeAlerts ?? 0;
  const criticalAlerts = metrics?.criticalAlerts ?? 0;
  const affectedDistricts = metrics?.affectedDistricts ?? 0;
  const affectedPopulation = metrics?.affectedPopulation ?? "0";
  const verifiedReports = typeof metrics?.verifiedCrowdReports === "number"
    ? metrics.verifiedCrowdReports.toLocaleString()
    : metrics?.verifiedCrowdReports ?? "0";
  const activeSources = metrics?.activeDataSources ?? 6;
  const totalSources = metrics?.totalDataSources ?? 6;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {/* 1. Active Alerts */}
      <StatCard
        label="Active Alerts"
        value={activeAlerts}
        icon={<Bell className="h-5 w-5" />}
        iconColor="primary"
        live
        trend={{ direction: "up", value: "+8%", label: "vs yesterday" }}
        description="National hazard warnings"
      />

      {/* 2. Critical Alerts */}
      <StatCard
        label="Critical Alerts"
        value={criticalAlerts}
        icon={<ShieldAlert className="h-5 w-5" />}
        iconColor="critical"
        live
        onClick={onFilterCritical}
        trend={{ direction: "up", value: "+2", label: "new past 4h" }}
        description="Requires immediate action"
        className="border-severity-critical-border/50 bg-severity-critical-bg/10 hover:border-severity-critical"
      />

      {/* 3. Affected Districts */}
      <StatCard
        label="Affected Districts"
        value={affectedDistricts}
        unit="/ 785"
        icon={<MapPin className="h-5 w-5" />}
        iconColor="high"
        trend={{ direction: "neutral", value: "87", label: "districts active" }}
        description="Across 16 states & UTs"
      />

      {/* 4. Affected Population */}
      <StatCard
        label="Population at Risk"
        value={affectedPopulation}
        icon={<Users className="h-5 w-5" />}
        iconColor="moderate"
        trend={{ direction: "up", value: "High", label: "density zones" }}
        description="Estimated exposure"
      />

      {/* 5. Verified Crowd Reports */}
      <StatCard
        label="Verified Reports"
        value={verifiedReports}
        icon={<CheckCircle className="h-5 w-5" />}
        iconColor="low"
        trend={{ direction: "up", value: "94%", label: "avg confidence" }}
        description="Crowdsourced field reports"
      />

      {/* 6. Active Data Feeds */}
      <StatCard
        label="Data Feeds"
        value={`${activeSources}/${totalSources}`}
        icon={<Database className="h-5 w-5" />}
        iconColor="info"
        trend={{ direction: "neutral", value: "100%", label: "uptime" }}
        description="IMD, CWC, NCS, FIRMS, ISRO"
      />
    </div>
  );
}

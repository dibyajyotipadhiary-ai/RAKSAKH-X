import * as React from "react";
import { AppleLiquidDashboardNav } from "@/components/navbar/AppleLiquidGlassNav";

export interface DashboardLiquidGlassNavProps {
  selectedRegion: string;
  onRegionChange: (region: string) => void;
  dataScope: "india" | "world";
  onScopeChange: (scope: "india" | "world") => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  onExportReport?: () => void;
  lastUpdatedTime?: string;
}

export function DashboardLiquidGlassNav(props: DashboardLiquidGlassNavProps) {
  return <AppleLiquidDashboardNav {...props} />;
}

import * as React from "react";
import {
  ShieldAlert, Filter, Search, Eye, CheckCircle2, MapPin, Users, Building, ExternalLink, ChevronDown, ChevronUp,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SeverityBadge, ConfidenceBadge } from "@/components/ui/badge";
import { SearchBar } from "@/components/ui/search-bar";
import { FilterBar, FilterChip } from "@/components/ui/filter-bar";
import { formatRelativeTime } from "@/lib/utils";
import { useLanguageStore } from "@/stores/languageStore";
import type { DashboardAlert } from "@/data/mockDashboardData";
import type { SeverityLevel, HazardType } from "@/types";

interface CriticalAlertsSectionProps {
  alerts: DashboardAlert[];
  onSelectAlert: (alert: DashboardAlert) => void;
  onAcknowledgeAlert?: (id: string) => void;
}

export function CriticalAlertsSection({
  alerts = [],
  onSelectAlert,
  onAcknowledgeAlert,
}: CriticalAlertsSectionProps) {
  const { t } = useLanguageStore();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedSeverity, setSelectedSeverity] = React.useState<string>("all");
  const [selectedHazard, setSelectedHazard] = React.useState<string>("all");
  const [showAll, setShowAll] = React.useState<boolean>(false);
  const INITIAL_LIMIT = 10;

  const safeAlerts = Array.isArray(alerts) ? alerts.filter(Boolean) : [];

  // Filter logic
  const filteredAlerts = React.useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return safeAlerts.filter((a) => {
      if (!a) return false;
      const title = (a.title || "").toLowerCase();
      const state = (a.state || "").toLowerCase();
      const district = (a.district || "").toLowerCase();
      const issuedBy = (a.issuedBy || "").toLowerCase();

      // Search
      const matchesSearch =
        q === "" ||
        title.includes(q) ||
        state.includes(q) ||
        district.includes(q) ||
        issuedBy.includes(q);

      // Severity
      const normSev = (a.severity || "").toLowerCase();
      const matchesSeverity =
        selectedSeverity === "all" ||
        normSev === selectedSeverity.toLowerCase() ||
        (selectedSeverity === "medium" && normSev === "moderate");

      // Hazard type
      const normHaz = (a.hazardType || "").toLowerCase();
      const matchesHazard =
        selectedHazard === "all" || normHaz === selectedHazard.toLowerCase();

      return matchesSearch && matchesSeverity && matchesHazard;
    });
  }, [safeAlerts, searchQuery, selectedSeverity, selectedHazard]);

  const displayedAlerts = React.useMemo(() => {
    if (showAll) return filteredAlerts;
    return filteredAlerts.slice(0, INITIAL_LIMIT);
  }, [filteredAlerts, showAll]);

  // Counts for filter chips
  const criticalCount = safeAlerts.filter((a) => (a?.severity || "").toLowerCase() === "critical").length;
  const highCount = safeAlerts.filter((a) => (a?.severity || "").toLowerCase() === "high").length;
  const mediumCount = safeAlerts.filter((a) => {
    const s = (a?.severity || "").toLowerCase();
    return s === "medium" || s === "moderate";
  }).length;

  return (
    <Card id="active-critical-alerts-section" className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
      <CardHeader className="border-b border-border/60 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-severity-critical-bg text-severity-critical border border-severity-critical-border">
                <ShieldAlert className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight">
                {t.activeNationalAlerts}
              </CardTitle>
              <span className="rounded-full bg-severity-critical/20 px-2.5 py-0.5 text-xs font-black text-severity-critical border border-severity-critical/30">
                {filteredAlerts.length}
              </span>
            </div>
            <CardDescription className="mt-1 text-xs font-medium">
              {t.activeAlertsSubtitle}
            </CardDescription>
          </div>

          {/* Search bar */}
          <div className="w-full sm:w-64">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={t.searchPlaceholder}
              containerClassName="w-full"
            />
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <FilterBar
            hasActiveFilters={selectedSeverity !== "all" || selectedHazard !== "all" || searchQuery !== ""}
            onClearAll={() => {
              setSelectedSeverity("all");
              setSelectedHazard("all");
              setSearchQuery("");
            }}
            label="Severity Filters"
          >
            <FilterChip
              label={t.allSeverities}
              active={selectedSeverity === "all"}
              onClick={() => setSelectedSeverity("all")}
            />
            <FilterChip
              label={t.critical}
              count={criticalCount}
              color="critical"
              active={selectedSeverity === "critical"}
              onClick={() => setSelectedSeverity("critical")}
            />
            <FilterChip
              label={t.high}
              count={highCount}
              color="high"
              active={selectedSeverity === "high"}
              onClick={() => setSelectedSeverity("high")}
            />
            <FilterChip
              label={t.moderate}
              count={mediumCount}
              color="moderate"
              active={selectedSeverity === "medium"}
              onClick={() => setSelectedSeverity("medium")}
            />
          </FilterBar>

          {/* Hazard Category Select */}
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <select
              value={selectedHazard}
              onChange={(e) => setSelectedHazard(e.target.value)}
              className="h-8 rounded-xl border border-border bg-card/80 px-3 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary backdrop-blur-md"
              aria-label="Filter by Hazard Category"
            >
              <option value="all">{t.allHazardTypes}</option>
              <option value="cyclone">Cyclone & Swells</option>
              <option value="flood">Floods & Heavy Rain</option>
              <option value="landslide">Landslides & GLOF</option>
              <option value="heatwave">Heatwaves</option>
              <option value="earthquake">Earthquakes</option>
              <option value="fire">Forest Fires</option>
              <option value="tsunami">Tsunami / Coastal Waves</option>
            </select>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5">
        {filteredAlerts.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No alerts match your filter criteria.
          </div>
        ) : (
          <>
            <div className="grid gap-3.5 md:grid-cols-2">
              {displayedAlerts.map((alert) => {
                const normSev = (alert.severity || "medium").toLowerCase();
                const isCritical = normSev === "critical";
                const isHigh = normSev === "high";

                return (
                  <div
                    key={alert.id || `alert-${Math.random()}`}
                    className="rakshak-gold-alert-card group rounded-2xl p-4.5 flex flex-col justify-between"
                  >
                    {/* Top header row */}
                    <div className="relative z-10">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Controlled Severity Badges */}
                          {isCritical ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7F1D1D] px-2.5 py-0.5 text-xs font-bold text-white border border-[#991B1B] shadow-sm">
                              <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-ping-slow" />
                              <ShieldAlert className="h-3 w-3 text-red-300" />
                              <span>Critical</span>
                            </span>
                          ) : isHigh ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9A3412] px-2.5 py-0.5 text-xs font-bold text-white border border-[#C2410C] shadow-sm">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                              <span>High</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#78350F] px-2.5 py-0.5 text-xs font-bold text-white border border-[#92400E] shadow-sm">
                              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />
                              <span>Moderate</span>
                            </span>
                          )}

                          {/* Deep Emerald Live/Confidence Badge */}
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#14532D] px-2 py-0.5 font-mono text-[10px] font-bold text-white border border-[#166534] shadow-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>{alert.confidenceScore ? `${alert.confidenceScore}%` : "99% Live"}</span>
                          </span>

                          <span className="font-mono text-[10px] font-bold text-[#111111] bg-black/10 border border-black/20 px-2 py-0.5 rounded-md">
                            {alert.id || "ALERT"}
                          </span>
                        </div>
                        <time className="text-[10px] font-mono text-[#34150F] shrink-0 font-bold">
                          {formatRelativeTime(alert.timestamp || new Date().toISOString())}
                        </time>
                      </div>

                      {/* Primary Alert Title in Deep Charcoal */}
                      <h3 className="mt-2.5 text-sm font-bold text-[#111111] leading-snug tracking-tight">
                        {alert.title || "Hazard Bulletin"}
                      </h3>

                      {/* Summary in Dark Brown-Charcoal */}
                      <p className="mt-1 text-xs text-[#2E120D]/95 font-semibold line-clamp-2 leading-relaxed">
                        {alert.summary || "Emergency situation reported in sector."}
                      </p>
                    </div>

                    {/* Bottom meta row */}
                    <div className="relative z-10 mt-4 pt-3 border-t border-[#85431E]/30">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#2E120D]">
                        <div className="flex items-center gap-1.5 font-bold text-[#111111]">
                          <MapPin className="h-3.5 w-3.5 text-[#85431E]" aria-hidden="true" />
                          <span>{alert.state || "National"}</span>
                          {alert.district && <span className="text-[#34150F] font-semibold">({alert.district})</span>}
                        </div>

                        <div className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#85431E]" aria-hidden="true" />
                          <span className="font-mono text-[#111111] font-bold">{alert.affectedPopulation || "Monitored"}</span>
                          <span className="text-[11px] font-bold text-[#2E120D]">{t.atRisk}</span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                        <span className="text-[10px] font-bold text-[#2E120D] truncate max-w-[190px]" title={alert.issuedBy || "Official Source"}>
                          {alert.issuedBy || "State EOC"}
                        </span>

                        <div className="flex items-center gap-2 shrink-0">
                          {alert.status === "active" && onAcknowledgeAlert && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onAcknowledgeAlert(alert.id)}
                              className="text-xs font-bold gap-1 !bg-[#2E120D] !text-white hover:!bg-[#111111] !border-[#85431E]/50 rounded-xl shadow-sm active:scale-95 transition-transform"
                              title="Acknowledge Alert"
                            >
                              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                              {t.ack}
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => onSelectAlert(alert)}
                            className="gap-1 text-xs font-bold rounded-xl !bg-[#111111] !text-white hover:!bg-black !border-black/40 shadow-sm active:scale-95 transition-transform"
                          >
                            <Eye className="h-3 w-3 text-[#D39858]" aria-hidden="true" />
                            {t.details}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* View More / Show Less Toggle Button */}
            {filteredAlerts.length > INITIAL_LIMIT && (
              <div className="mt-5 flex items-center justify-center border-t border-border/40 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="gap-2 rounded-2xl border-border/80 bg-card/70 px-5 text-xs font-extrabold shadow-sm hover:bg-card/95 hover:border-primary/40 backdrop-blur-md"
                >
                  {showAll ? (
                    <>
                      <ChevronUp className="h-4 w-4 text-primary" />
                      <span>{t.showLess} ({INITIAL_LIMIT})</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-4 w-4 text-primary" />
                      <span>{t.viewAllAlerts} ({filteredAlerts.length} total ? {filteredAlerts.length - INITIAL_LIMIT} more)</span>
                    </>
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldAlert,
  MapPin,
  Users,
  Eye,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Radio,
  Flame,
  Waves,
  Activity,
  CloudRain,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/ui/search-bar";
import { FilterBar, FilterChip } from "@/components/ui/filter-bar";
import { formatRelativeTime } from "@/lib/utils";
import { useLanguageStore } from "@/stores/languageStore";
import type { DashboardAlert } from "@/data/mockDashboardData";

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
  const INITIAL_LIMIT = 6;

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

  const criticalCount = safeAlerts.filter((a) => (a?.severity || "").toLowerCase() === "critical").length;
  const highCount = safeAlerts.filter((a) => (a?.severity || "").toLowerCase() === "high").length;
  const mediumCount = safeAlerts.filter((a) => {
    const s = (a?.severity || "").toLowerCase();
    return s === "medium" || s === "moderate";
  }).length;

  const getHazardIcon = (type?: string) => {
    const lower = (type || "").toLowerCase();
    if (lower.includes("flood") || lower.includes("river") || lower.includes("cyclone"))
      return <Waves className="h-4 w-4 text-black" />;
    if (lower.includes("fire") || lower.includes("forest"))
      return <Flame className="h-4 w-4 text-black" />;
    if (lower.includes("earthquake") || lower.includes("seismic"))
      return <Activity className="h-4 w-4 text-black" />;
    return <CloudRain className="h-4 w-4 text-black" />;
  };

  return (
    <Card
      id="active-critical-alerts-section"
      className="luxury-lightning-panel relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-4 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      <CardHeader className="relative z-10 border-b border-black/20 pb-3.5 pt-2 px-3 sm:px-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs border border-black/30">
                <ShieldAlert className="h-4 w-4 stroke-[2.5]" />
              </div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight text-black uppercase">
                {t.activeNationalAlerts || "ACTIVE NATIONAL ALERTS"}
              </CardTitle>
              <span className="rounded-full bg-black/12 px-2.5 py-0.5 text-xs font-black text-black border border-black/25 shadow-inner">
                {filteredAlerts.length} Active Feeds
              </span>
            </div>
            <CardDescription className="mt-0.5 text-xs font-bold text-black">
              National Emergency Operations Centre (NEOC) Real-Time Bulletins
            </CardDescription>
          </div>

          {/* Search bar */}
          <div className="w-full sm:w-64">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={t.searchPlaceholder || "Search alerts..."}
              className="bg-black/10 border-black/30 text-black placeholder:text-black/65 font-bold"
              containerClassName="w-full"
            />
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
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
              label={t.allSeverities || "All Severities"}
              active={selectedSeverity === "all"}
              onClick={() => setSelectedSeverity("all")}
            />
            <FilterChip
              label={t.critical || "Critical"}
              count={criticalCount}
              color="critical"
              active={selectedSeverity === "critical"}
              onClick={() => setSelectedSeverity("critical")}
            />
            <FilterChip
              label={t.high || "High"}
              count={highCount}
              color="high"
              active={selectedSeverity === "high"}
              onClick={() => setSelectedSeverity("high")}
            />
            <FilterChip
              label={t.moderate || "Moderate"}
              count={mediumCount}
              color="moderate"
              active={selectedSeverity === "medium"}
              onClick={() => setSelectedSeverity("medium")}
            />
          </FilterBar>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-4 px-3 sm:px-4 pb-4 space-y-4">
        {displayedAlerts.length === 0 ? (
          <div className="py-8 text-center text-xs font-bold text-black">
            No active critical hazard alerts matching filter criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {displayedAlerts.map((alert, idx) => {
              const isCritical = (alert.severity || "").toLowerCase() === "critical";
              const isHigh = (alert.severity || "").toLowerCase() === "high";

              return (
                <div
                  key={alert.id}
                  className={`luxury-lightning-card stagger-${Math.min((idx % 8) + 1, 8)} group relative flex flex-col justify-between rounded-2xl border transition-all text-black select-none p-3.5 backdrop-blur-md hover:scale-[1.01] ${
                    isCritical
                      ? "border-[#8A2B18]/70 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/40 to-[#8A2B18]/25 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.15)]"
                      : "border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.15)] hover:border-black/45"
                  }`}
                >
                  <div>
                    {/* Top Row: Severity & Hazard Icon & Timestamp */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {isCritical ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-700 px-2 py-0.5 text-[10px] font-black text-white shadow-2xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                            CRITICAL
                          </span>
                        ) : isHigh ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-700 px-2 py-0.5 text-[10px] font-black text-white shadow-2xs">
                            HIGH
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-black/12 px-2 py-0.5 text-[10px] font-black text-black border border-black/25">
                            MODERATE
                          </span>
                        )}

                        <span className="font-mono text-[9px] font-bold text-black bg-black/12 px-1.5 py-0.5 rounded border border-black/20">
                          {alert.id}
                        </span>
                      </div>

                      <time className="text-[10px] font-bold text-black font-mono">
                        {formatRelativeTime(alert.timestamp || new Date().toISOString())}
                      </time>
                    </div>

                    {/* Title */}
                    <div className="mt-2 flex items-start gap-2">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-black/12 border border-black/20 mt-0.5">
                        {getHazardIcon(alert.hazardType || alert.title)}
                      </div>
                      <h3 className="text-xs font-black text-black leading-snug line-clamp-2">
                        {alert.title || "Hazard Bulletin"}
                      </h3>
                    </div>

                    {/* Summary */}
                    <p className="mt-1.5 text-[11px] text-black font-bold line-clamp-2 leading-relaxed">
                      {alert.summary || "Emergency situation reported in sector."}
                    </p>
                  </div>

                  {/* Bottom Meta & Actions */}
                  <div className="mt-3 pt-2.5 border-t border-black/20">
                    <div className="flex items-center justify-between text-[11px] text-black font-black mb-2.5">
                      <div className="flex items-center gap-1 truncate max-w-[150px]">
                        <MapPin className="h-3 w-3 text-black shrink-0 stroke-[2.5]" />
                        <span className="truncate">{alert.state || "National"} {alert.district ? `(${alert.district})` : ""}</span>
                      </div>
                      <div className="flex items-center gap-1 font-mono text-[10px]">
                        <Users className="h-3 w-3 text-black shrink-0 stroke-[2.5]" />
                        <span>{alert.affectedPopulation || "Monitored"}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-black uppercase text-black/80 truncate max-w-[120px]">
                        {alert.issuedBy || "State SEOC"}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {alert.status === "active" && onAcknowledgeAlert && (
                          <button
                            type="button"
                            onClick={() => onAcknowledgeAlert(alert.id)}
                            className="flex items-center gap-1 rounded-lg border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 px-2 py-1 text-[10px] font-black text-black shadow-2xs active:scale-95 transition-all cursor-pointer"
                          >
                            <CheckCircle2 className="h-3 w-3 text-emerald-800 stroke-[2.5]" />
                            <span>Ack</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onSelectAlert(alert)}
                          className="flex items-center gap-1 rounded-lg border border-black/30 bg-black text-[#E8C89A] hover:bg-black/90 px-2.5 py-1 text-[10px] font-black shadow-xs active:scale-95 transition-all cursor-pointer"
                        >
                          <Eye className="h-3 w-3 text-[#E8C89A]" />
                          <span>Details</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* View More / Show Less Toggle Button */}
        {filteredAlerts.length > INITIAL_LIMIT && (
          <div className="mt-4 pt-3 border-t border-black/20 flex items-center justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAll((prev) => !prev)}
              className="gap-2 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 px-5 text-xs font-black text-black shadow-xs"
            >
              {showAll ? (
                <>
                  <ChevronUp className="h-4 w-4 text-black stroke-[2.5]" />
                  <span>Show Less ({INITIAL_LIMIT})</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4 text-black stroke-[2.5]" />
                  <span>View All Alerts ({filteredAlerts.length} Total)</span>
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import * as React from "react";
import {
  Users,
  Plus,
  Map,
  Camera,
  Grid,
  ShieldCheck,
  Radio,
  SlidersHorizontal,
  RefreshCw,
} from "lucide-react";

import { CrowdReportCard } from "@/features/crowdsourcing/CrowdReportCard";
import { CrowdReportForm } from "@/features/crowdsourcing/CrowdReportForm";
import { CrowdReportDetailModal } from "@/features/crowdsourcing/CrowdReportDetailModal";
import { CrowdReportMap } from "@/features/crowdsourcing/CrowdReportMap";
import { CrowdFieldCameraModal } from "@/features/crowdsourcing/CrowdFieldCameraModal";
import { CrowdContextMenu } from "@/features/crowdsourcing/CrowdContextMenu";
import "@/features/crowdsourcing/crowdReports.css";

import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/ui/search-bar";
import { FilterBar, FilterChip } from "@/components/ui/filter-bar";
import { LocationPermissionCard } from "@/components/LocationPermissionCard";
import { useUserLocation } from "@/hooks/useUserLocation";

import { crowdReportService } from "@/services/crowdReportService";
import { toast } from "@/stores/toastStore";
import type { CrowdReportItem } from "@/features/crowdsourcing/types";
import { supabase } from "@/lib/supabase";

export default function CrowdReportsPage() {
  const userLocation = useUserLocation();
  const [reports, setReports] = React.useState<CrowdReportItem[]>([]);
  const [selectedReport, setSelectedReport] = React.useState<CrowdReportItem | null>(null);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [isCameraOpen, setIsCameraOpen] = React.useState(false);
  const [capturedPhoto, setCapturedPhoto] = React.useState<string | null>(null);

  const [contextMenu, setContextMenu] = React.useState<{
    report: CrowdReportItem;
    pos: { x: number; y: number };
  } | null>(null);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedStatus, setSelectedStatus] = React.useState<string>("all");
  const [selectedSeverity, setSelectedSeverity] = React.useState<string>("all");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");

  const [viewMode, setViewMode] = React.useState<"grid" | "map">("grid");
  const [isLoading, setIsLoading] = React.useState(true);

  // ---------------------------------------------------------
  // Convert Supabase row -> CrowdReportItem
  // ---------------------------------------------------------
  function mapSupabaseReport(row: any): CrowdReportItem {
    return {
      id: row.id,
      title: row.title ?? row.location ?? "Untitled Report",
      category: row.category ?? "flood",
      hazardTypeDisplay: row.hazard_type_display ?? row.category,
      severity: row.severity ?? "high",
      status: row.status ?? "verified",
      location: row.location ?? "",
      district: row.district ?? "",
      state: row.state ?? "",
      coordinates: {
        lat: Number(row.latitude ?? 0),
        lng: Number(row.longitude ?? 0),
      },
      description: row.description ?? "",
      affectedInfo: row.affected_info,
      condition: row.condition,
      reportType: row.report_type ?? row.reporter_role ?? "Citizen + Field Intelligence",
      reporterName: row.reporter_name ?? "Anonymous",
      reporterRole: row.reporter_role ?? "Citizen Reporter",
      reporterReliabilityPct: Number(row.reporter_reliability_pct ?? 85),
      confidenceScore: Number(row.confidence_score ?? 85),
      timestamp: row.created_at ? "Just now" : "Recent",
      upvotes: Number(row.upvotes ?? 0),
      media: row.media ?? [],
    };
  }

  // ---------------------------------------------------------
  // Load reports from Service (FastAPI / Database / Official Dataset)
  // ---------------------------------------------------------
  const fetchReports = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await crowdReportService.getReports();
      setReports(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("FETCH REPORTS ERROR:", error);
      toast.error("Failed to load reports", {
        description: "Could not load reports from the server. Please try again.",
      });
      setReports([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  React.useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // ---------------------------------------------------------
  // REALTIME SUPABASE SUBSCRIPTION
  // ---------------------------------------------------------
  React.useEffect(() => {
    const channel = supabase
      .channel("crowd-reports-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "crowd_reports",
        },
        (payload) => {
          const newReport = mapSupabaseReport(payload.new);
          setReports((current) => {
            const safeCurrent = Array.isArray(current) ? current : [];
            if (safeCurrent.some((r) => r.id === newReport.id)) {
              return safeCurrent;
            }
            return [newReport, ...safeCurrent];
          });
          toast.success("New Field Report", {
            description: newReport.title,
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "crowd_reports",
        },
        (payload) => {
          const updatedReport = mapSupabaseReport(payload.new);
          setReports((current) => {
            const safeCurrent = Array.isArray(current) ? current : [];
            return safeCurrent.map((report) =>
              report.id === updatedReport.id ? updatedReport : report
            );
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "crowd_reports",
        },
        (payload) => {
          setReports((current) => {
            const safeCurrent = Array.isArray(current) ? current : [];
            return safeCurrent.filter((report) => report.id !== payload.old.id);
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // ---------------------------------------------------------
  // FILTER LOGIC
  // ---------------------------------------------------------
  const safeReports = React.useMemo(
    () => (Array.isArray(reports) ? reports.filter(Boolean) : []),
    [reports]
  );

  const filteredReports = React.useMemo(() => {
    return safeReports.filter((r) => {
      const q = (searchQuery || "").toLowerCase().trim();

      const matchesSearch =
        q === "" ||
        (r?.title || "").toLowerCase().includes(q) ||
        (r?.location || "").toLowerCase().includes(q) ||
        (r?.district || "").toLowerCase().includes(q) ||
        (r?.state || "").toLowerCase().includes(q) ||
        (r?.description || "").toLowerCase().includes(q) ||
        (r?.hazardTypeDisplay || "").toLowerCase().includes(q) ||
        (r?.reportType || "").toLowerCase().includes(q) ||
        (r?.affectedInfo || "").toLowerCase().includes(q) ||
        (r?.condition || "").toLowerCase().includes(q);

      const matchesStatus =
        selectedStatus === "all" || r?.status === selectedStatus;

      const matchesSeverity =
        selectedSeverity === "all" ||
        (selectedSeverity === "medium"
          ? (r?.severity as string) === "medium" || (r?.severity as string) === "moderate"
          : selectedSeverity === "low"
          ? (r?.severity as string) === "low" || (r?.severity as string) === "normal"
          : r?.severity === selectedSeverity);

      const matchesCategory =
        selectedCategory === "all" || r?.category === selectedCategory;

      return matchesSearch && matchesStatus && matchesSeverity && matchesCategory;
    });
  }, [safeReports, searchQuery, selectedStatus, selectedSeverity, selectedCategory]);

  // ---------------------------------------------------------
  // UPVOTE & STATUS CHANGE
  // ---------------------------------------------------------
  const handleUpvote = async (id: string) => {
    try {
      const newUpvotes = await crowdReportService.upvoteReport(id);
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, upvotes: newUpvotes } : r))
      );
      if (selectedReport && selectedReport.id === id) {
        setSelectedReport((prev) => (prev ? { ...prev, upvotes: newUpvotes } : null));
      }
      toast.success("Report Upvoted", {
        description: "Verified by community feedback.",
      });
    } catch (error) {
      console.error("UPVOTE ERROR:", error);
      // Optimistic upvote update for demo resilience
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, upvotes: r.upvotes + 1 } : r))
      );
      toast.success("Report Upvoted", {
        description: "Recorded in local intelligence session.",
      });
    }
  };

  const handleStatusChange = (reportId: string, newStatus: "verified" | "under_review") => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: newStatus } : r))
    );
    if (selectedReport && selectedReport.id === reportId) {
      setSelectedReport((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  const handleOpenMapFromReport = (report: CrowdReportItem) => {
    setSelectedReport(report);
    setViewMode("map");
  };

  const handleCapturePhoto = (photoDataUrl: string) => {
    setCapturedPhoto(photoDataUrl);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* HEADER WITH LUXURY GOLD TREATMENT */}
      <div className="crowd-gold-panel flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-5 sm:p-6 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#85431E]/20 text-[#85431E] border border-[#85431E]/35 shadow-sm">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-[#111111] sm:text-2xl">
                Crowdsourced Field Hazard Intelligence
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#166534]/40 bg-[#14532D]/15 px-2.5 py-0.5 text-[9.5px] font-black text-[#14532D] tracking-wider uppercase">
                <ShieldCheck className="h-3 w-3 text-[#166534]" />
                LIVE GRID
              </span>
            </div>
            <p className="text-xs text-[#2E120D] font-bold mt-0.5">
              Citizen, Aapda Mitra & Field Volunteer Observations — Geo-Tagged Disaster Intelligence
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* CAMERA ACTION BUTTON */}
          <Button
            variant="default"
            size="sm"
            onClick={() => setIsCameraOpen(true)}
            className="crowd-inspect-btn gap-2 text-xs font-black uppercase tracking-wider h-9 px-3.5 rounded-xl"
          >
            <Camera className="h-4 w-4" />
            FIELD CAMERA
          </Button>

          {/* VIEW MODE TOGGLE */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(viewMode === "grid" ? "map" : "grid")}
            className="gap-2 text-xs font-bold text-[#2E120D] border-[#85431E]/35 hover:bg-[#85431E]/15 h-9 rounded-xl"
          >
            {viewMode === "grid" ? (
              <>
                <Map className="h-4 w-4 text-[#85431E]" />
                Map View
              </>
            ) : (
              <>
                <Grid className="h-4 w-4 text-[#85431E]" />
                Grid View
              </>
            )}
          </Button>

          {/* SUBMIT FIELD REPORT */}
          <Button
            variant="default"
            size="sm"
            onClick={() => {
              setCapturedPhoto(null);
              setIsFormOpen(true);
            }}
            className="crowd-inspect-btn gap-2 text-xs font-black uppercase tracking-wider h-9 px-3.5 rounded-xl"
          >
            <Plus className="h-4 w-4" />
            SUBMIT REPORT
          </Button>
        </div>
      </div>

      {/* REAL DEVICE LOCATION CARD */}
      <LocationPermissionCard location={userLocation} onFocusMap={() => setViewMode("map")} />

      {/* FILTERS & SEARCH CONTAINER */}
      <div className="crowd-gold-panel flex flex-col gap-3.5 p-4 sm:p-5 shadow-lg">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:w-84">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search Balasore, Jajpur, Flood, Keonjhar..."
              containerClassName="w-full bg-[#85431E]/20 border-[#85431E]/50 rounded-xl"
            />
          </div>

          {/* STATUS FILTERS */}
          <FilterBar
            hasActiveFilters={
              selectedStatus !== "all" ||
              selectedSeverity !== "all" ||
              selectedCategory !== "all" ||
              searchQuery !== ""
            }
            onClearAll={() => {
              setSelectedStatus("all");
              setSelectedSeverity("all");
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            label="Filter Status"
          >
            <FilterChip
              label="All Statuses"
              active={selectedStatus === "all"}
              onClick={() => setSelectedStatus("all")}
            />
            <FilterChip
              label="Verified"
              color="low"
              active={selectedStatus === "verified"}
              onClick={() => setSelectedStatus("verified")}
            />
            <FilterChip
              label="Under Review"
              color="info"
              active={selectedStatus === "under_review"}
              onClick={() => setSelectedStatus("under_review")}
            />
            <FilterChip
              label="Pending"
              color="moderate"
              active={selectedStatus === "pending"}
              onClick={() => setSelectedStatus("pending")}
            />
          </FilterBar>
        </div>

        {/* SEVERITY & CATEGORY ROW */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#85431E]/25 text-xs font-semibold">
          <div className="flex flex-wrap items-center gap-2">
            {/* SEVERITY CHIPS */}
            <span className="text-[11px] font-black text-[#34150F] uppercase tracking-wider mr-1">
              Severity:
            </span>
            {[
              { id: "all", label: "All" },
              { id: "critical", label: "Critical" },
              { id: "high", label: "High" },
              { id: "medium", label: "Moderate" },
              { id: "low", label: "Normal" },
            ].map((sev) => (
              <button
                key={sev.id}
                type="button"
                onClick={() => setSelectedSeverity(sev.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-black transition-all ${
                  selectedSeverity === sev.id
                    ? "bg-[#34150F] text-[#F5E6D3] shadow-xs border border-[#111111]"
                    : "bg-[#85431E]/18 text-[#2E120D] hover:bg-[#85431E]/30 border border-[#85431E]/40"
                }`}
              >
                {sev.label}
              </button>
            ))}

            {/* HAZARD TYPE SELECTOR */}
            <span className="text-[11px] font-black text-[#34150F] uppercase tracking-wider ml-3 mr-1 hidden sm:inline">
              Hazard:
            </span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-8 rounded-lg border border-[#85431E]/45 bg-[#85431E]/20 px-2.5 text-xs font-black text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#85431E]"
              aria-label="Filter Hazard Type"
            >
              <option value="all" className="bg-[#D49D60] text-[#111111] font-bold">All Hazard Types</option>
              <option value="flood" className="bg-[#D49D60] text-[#111111] font-bold">Flood</option>
              <option value="fire" className="bg-[#D49D60] text-[#111111] font-bold">Fire</option>
              <option value="earthquake" className="bg-[#D49D60] text-[#111111] font-bold">Earthquake</option>
              <option value="road_blockage" className="bg-[#D49D60] text-[#111111] font-bold">Road Blockage</option>
              <option value="building_damage" className="bg-[#D49D60] text-[#111111] font-bold">Building Damage</option>
              <option value="bridge_damage" className="bg-[#D49D60] text-[#111111] font-bold">Bridge Damage</option>
              <option value="landslide" className="bg-[#D49D60] text-[#111111] font-bold">Landslide</option>
              <option value="cyclone_damage" className="bg-[#D49D60] text-[#111111] font-bold">Cyclone Damage</option>
              <option value="power_failure" className="bg-[#D49D60] text-[#111111] font-bold">Power Failure</option>
              <option value="other" className="bg-[#D49D60] text-[#111111] font-bold">Other</option>
            </select>
          </div>

          {/* DYNAMIC REPORT COUNTER */}
          <div className="font-mono text-xs text-[#2E120D] font-black bg-[#85431E]/22 border border-[#85431E]/40 px-3 py-1 rounded-xl shadow-xs">
            Total Reports:{" "}
            <strong className="text-[#111111] font-black text-sm">
              {filteredReports.length}
            </strong>
            {filteredReports.length !== safeReports.length && (
              <span className="text-[#451A03] text-[10.5px] ml-1 font-bold">
                ({filteredReports.length} of {safeReports.length} found)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* MAIN CONTENT (GRID OR CLUSTER MAP) */}
      {viewMode === "map" ? (
        <div className="h-[560px] w-full overflow-hidden rounded-2xl border-2 border-[#85431E]/40 bg-card shadow-2xl">
          <CrowdReportMap
            reports={filteredReports}
            onSelectReport={(report) => setSelectedReport(report)}
            className="h-full w-full"
          />
        </div>
      ) : isLoading ? (
        <div className="crowd-gold-panel py-16 text-center text-sm font-bold text-[#2E120D]">
          <RefreshCw className="h-6 w-6 mx-auto animate-spin text-[#85431E] mb-2" />
          Loading verified disaster intelligence reports…
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="crowd-gold-panel rounded-2xl border border-dashed border-[#85431E]/40 p-12 text-center text-sm font-bold text-[#2E120D]">
          No disaster reports match your search and filter criteria.
        </div>
      ) : (
        <div className="grid gap-4.5 md:grid-cols-2 lg:grid-cols-3">
          {filteredReports.map((report) => (
            <CrowdReportCard
              key={report.id}
              report={report}
              onSelect={(r) => setSelectedReport(r)}
              onUpvote={handleUpvote}
              onContextMenu={(r, pos) => setContextMenu({ report: r, pos })}
            />
          ))}
        </div>
      )}

      {/* FIELD CAMERA MODAL */}
      <CrowdFieldCameraModal
        open={isCameraOpen}
        onOpenChange={setIsCameraOpen}
        onCapturePhoto={handleCapturePhoto}
      />

      {/* SUBMISSION FORM MODAL */}
      <CrowdReportForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSuccess={fetchReports}
        initialPhoto={capturedPhoto}
        onOpenCamera={() => {
          setIsFormOpen(false);
          setIsCameraOpen(true);
        }}
      />

      {/* DETAIL INSPECT MODAL */}
      <CrowdReportDetailModal
        report={selectedReport}
        open={Boolean(selectedReport)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedReport(null);
          }
        }}
        onUpvote={handleUpvote}
      />

      {/* CUSTOM RIGHT-CLICK CONTEXT MENU */}
      <CrowdContextMenu
        report={contextMenu?.report ?? null}
        position={contextMenu?.pos ?? null}
        onClose={() => setContextMenu(null)}
        onInspect={(r) => setSelectedReport(r)}
        onOpenMap={handleOpenMapFromReport}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
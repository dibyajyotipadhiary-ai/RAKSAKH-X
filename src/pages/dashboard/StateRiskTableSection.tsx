import * as React from "react";
import { Globe, Search, Filter, Eye } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { SeverityBadge } from "@/components/ui/badge";
import { SearchBar } from "@/components/ui/search-bar";
import { FilterBar, FilterChip } from "@/components/ui/filter-bar";
import { Button } from "@/components/ui/button";
import type { StateRiskItem } from "@/data/mockDashboardData";
import type { SeverityLevel } from "@/types";

interface StateRiskTableSectionProps {
  data: StateRiskItem[];
  onSelectState?: (state: StateRiskItem) => void;
}

export function StateRiskTableSection({ data = [], onSelectState }: StateRiskTableSectionProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedRisk, setSelectedRisk] = React.useState<string>("all");
  const [page, setPage] = React.useState(1);
  const pageSize = 8;

  const safeData = Array.isArray(data) ? data.filter(Boolean) : [];

  // Filtered dataset
  const filteredData = React.useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return safeData.filter((item) => {
      if (!item) return false;
      const name = (item.name || "").toLowerCase();
      const code = (item.code || "").toLowerCase();
      const primaryHazard = (item.primaryHazard || "").toLowerCase();

      const matchesSearch =
        q === "" ||
        name.includes(q) ||
        code.includes(q) ||
        primaryHazard.includes(q);

      const normRisk = (item.riskLevel || "").toLowerCase();
      const matchesRisk =
        selectedRisk === "all" ||
        normRisk === selectedRisk.toLowerCase() ||
        (selectedRisk === "medium" && normRisk === "moderate");

      return matchesSearch && matchesRisk;
    });
  }, [safeData, searchQuery, selectedRisk]);

  // Paginated slice
  const paginatedData = React.useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, page, pageSize]);

  // Reset pagination on filter change
  React.useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedRisk]);

  // Columns definition for DataTable
  const columns: ColumnDef<StateRiskItem>[] = [
    {
      key: "name",
      header: "State / UT",
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#85431E]/50 bg-[#2E120D] font-mono text-xs font-black text-white shadow-sm">
            {row.code}
          </div>
          <div>
            <p className="font-bold text-[#111111]">{row.name}</p>
            <p className="text-[10px] text-[#2E120D] uppercase font-bold">{row.primaryHazard} risk</p>
          </div>
        </div>
      ),
    },
    {
      key: "riskLevel",
      header: "Risk Level",
      cell: (row) => <SeverityBadge severity={row.riskLevel} size="sm" />,
      sortable: true,
    },
    {
      key: "activeAlerts",
      header: "Active Alerts",
      cell: (row) => (
        <span className="font-mono font-bold text-[#111111]">{row.activeAlerts}</span>
      ),
      sortable: true,
    },
    {
      key: "affectedDistricts",
      header: "Affected Districts",
      cell: (row) => (
        <div className="text-xs">
          <span className="font-mono font-bold text-[#111111]">{row.affectedDistricts}</span>
          <span className="text-[#2E120D] font-bold"> / {row.totalDistricts}</span>
        </div>
      ),
      sortable: true,
    },
    {
      key: "affectedPopulation",
      header: "Population at Risk",
      cell: (row) => (
        <span className="font-mono text-xs font-bold text-[#111111]">{row.affectedPopulation}</span>
      ),
    },
    {
      key: "lastUpdated",
      header: "Last Updated",
      cell: (row) => (
        <span className="font-mono text-[10px] text-[#2E120D] font-bold">{row.lastUpdated}</span>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      cell: (row) => (
        <Button
          variant="outline"
          size="xs"
          onClick={(e) => {
            e.stopPropagation();
            onSelectState?.(row);
          }}
          className="gap-1 text-xs font-bold rounded-xl !bg-[#111111] !text-white hover:!bg-black !border-black/40 shadow-xs"
        >
          <Eye className="h-3 w-3 text-[#D39858]" />
          View
        </Button>
      ),
    },
  ];

  return (
    <Card id="state-risk-overview-section" className="rakshak-gold-alert-card rounded-3xl border border-[#85431E]/40 shadow-xl overflow-hidden">
      <CardHeader className="border-b border-[#85431E]/30 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2E120D] text-[#D39858] border border-[#85431E]/50 shadow-sm">
                <Globe className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight text-[#111111]">India State Risk Directory</CardTitle>
              <span className="rounded-full bg-[#14532D] px-2.5 py-0.5 text-xs font-bold text-white border border-[#166534] shadow-xs">
                {filteredData.length} States & UTs
              </span>
            </div>
            <CardDescription className="mt-1 text-xs font-bold text-[#2E120D]/90">
              State-wise operational threat matrix, district impact, and emergency alert counters
            </CardDescription>
          </div>

          <div className="w-full sm:w-64">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search State or UT..."
              containerClassName="w-full"
            />
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-3">
          <FilterBar
            hasActiveFilters={selectedRisk !== "all" || searchQuery !== ""}
            onClearAll={() => {
              setSelectedRisk("all");
              setSearchQuery("");
            }}
            label="Risk Level Filters"
          >
            <FilterChip
              label="All States"
              active={selectedRisk === "all"}
              onClick={() => setSelectedRisk("all")}
            />
            <FilterChip
              label="Critical Risk"
              color="critical"
              count={safeData.filter((d) => (d?.riskLevel || "").toLowerCase() === "critical").length}
              active={selectedRisk === "critical"}
              onClick={() => setSelectedRisk("critical")}
            />
            <FilterChip
              label="High Risk"
              color="high"
              count={safeData.filter((d) => (d?.riskLevel || "").toLowerCase() === "high").length}
              active={selectedRisk === "high"}
              onClick={() => setSelectedRisk("high")}
            />
            <FilterChip
              label="Moderate Risk"
              color="moderate"
              count={safeData.filter((d) => {
                const s = (d?.riskLevel || "").toLowerCase();
                return s === "medium" || s === "moderate";
              }).length}
              active={selectedRisk === "medium"}
              onClick={() => setSelectedRisk("medium")}
            />
            <FilterChip
              label="Low Risk"
              color="low"
              count={safeData.filter((d) => (d?.riskLevel || "").toLowerCase() === "low").length}
              active={selectedRisk === "low"}
              onClick={() => setSelectedRisk("low")}
            />
          </FilterBar>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <DataTable<StateRiskItem>
          columns={columns}
          data={paginatedData}
          keyField="code"
          caption="India State Emergency Risk Table"
          onRowClick={(row) => onSelectState?.(row)}
          pagination={{
            page,
            pageSize,
            total: filteredData.length,
            onPageChange: setPage,
          }}
          emptyMessage="No state found matching the search/filter criteria."
        />
      </CardContent>
    </Card>
  );
}
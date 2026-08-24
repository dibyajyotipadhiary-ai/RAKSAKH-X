import * as React from "react";
import { Globe, Eye } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { SearchBar } from "@/components/ui/search-bar";
import { FilterBar, FilterChip } from "@/components/ui/filter-bar";
import { Button } from "@/components/ui/button";
import type { StateRiskItem } from "@/data/mockDashboardData";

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
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] font-mono text-xs font-black text-black shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_2px_4px_rgba(80,40,15,0.15)]">
            {row.code}
          </div>
          <div>
            <p className="font-black text-black">{row.name}</p>
            <p className="text-[10px] text-black/85 uppercase font-bold">{row.primaryHazard} risk</p>
          </div>
        </div>
      ),
    },
    {
      key: "riskLevel",
      header: "Risk Level",
      cell: (row) => {
        const isCrit = (row.riskLevel || "").toLowerCase() === "critical";
        const isHigh = (row.riskLevel || "").toLowerCase() === "high";
        return (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
              isCrit
                ? "bg-[#8A2B18]/25 text-[#7A1F10] border border-[#8A2B18]/60 shadow-inner"
                : isHigh
                ? "bg-amber-700/20 text-amber-950 border border-amber-800/40 shadow-inner"
                : "bg-black/12 text-black border border-black/25 shadow-inner"
            }`}
          >
            {row.riskLevel}
          </span>
        );
      },
      sortable: true,
    },
    {
      key: "activeAlerts",
      header: "Active Alerts",
      cell: (row) => (
        <span className="font-mono font-black text-black">{row.activeAlerts}</span>
      ),
      sortable: true,
    },
    {
      key: "affectedDistricts",
      header: "Affected Districts",
      cell: (row) => (
        <div className="text-xs">
          <span className="font-mono font-black text-black">{row.affectedDistricts}</span>
          <span className="text-black font-bold"> / {row.totalDistricts}</span>
        </div>
      ),
    },
    {
      key: "affectedPopulation",
      header: "Pop. at Risk",
      cell: (row) => (
        <span className="font-mono text-xs font-black text-black">
          {row.affectedPopulation}
        </span>
      ),
    },
    {
      key: "primaryHazard",
      header: "Primary Hazard",
      cell: (row) => (
        <span className="capitalize text-xs font-black text-black">
          {row.primaryHazard}
        </span>
      ),
    },
    {
      key: "code",
      header: "",
      cell: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onSelectState && onSelectState(row)}
          aria-label={`View details for ${row.name}`}
          className="rounded-lg border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black shadow-xs hover:brightness-105 active:scale-95 h-7 px-2 cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5 text-black stroke-[2.2]" />
        </Button>
      ),
    },
  ];

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;

  return (
    <Card
      id="state-risk-overview-section"
      className="luxury-lightning-panel relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      <CardHeader className="relative z-10 border-b border-black/20 pb-3.5 pt-3 px-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs border border-black/30">
              <Globe className="h-4.5 w-4.5 text-[#E8C89A]" />
            </div>
            <div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight text-black uppercase">
                India State & UT Risk Overview
              </CardTitle>
              <CardDescription className="text-xs font-bold text-black">
                Composite hazard vulnerability and active emergency declarations
              </CardDescription>
            </div>
          </div>

          <div className="w-full sm:w-64">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search state, code..."
              className="bg-black/10 border-black/30 text-black placeholder:text-black/65 font-bold"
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
            label="Risk Filter"
          >
            <FilterChip
              label="All States & UTs"
              active={selectedRisk === "all"}
              onClick={() => setSelectedRisk("all")}
            />
            <FilterChip
              label="Critical"
              color="critical"
              active={selectedRisk === "critical"}
              onClick={() => setSelectedRisk("critical")}
            />
            <FilterChip
              label="High"
              color="high"
              active={selectedRisk === "high"}
              onClick={() => setSelectedRisk("high")}
            />
            <FilterChip
              label="Moderate"
              color="moderate"
              active={selectedRisk === "medium"}
              onClick={() => setSelectedRisk("medium")}
            />
          </FilterBar>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 p-3 sm:p-4 space-y-3">
        <div className="overflow-x-auto rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 p-1 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] backdrop-blur-md text-black">
          <DataTable
            data={paginatedData}
            columns={columns}
            keyField="code"
            emptyMessage="No matching states or territories found."
          />
        </div>

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs font-black text-black">
            <span>Page {page} of {totalPages}</span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-xs font-black text-black shadow-xs hover:brightness-105 disabled:opacity-50 cursor-pointer"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-xs font-black text-black shadow-xs hover:brightness-105 disabled:opacity-50 cursor-pointer"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
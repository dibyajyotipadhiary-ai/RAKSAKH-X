import * as React from "react";
import {
  Shield, Globe, RefreshCw, Download, Bell, User, Clock,
  ChevronDown, CheckCircle2, SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { INDIAN_STATES } from "@/data/constants";

interface DashboardHeaderProps {
  selectedRegion: string;
  onRegionChange: (region: string) => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  onExportReport?: () => void;
}

export function DashboardHeader({
  selectedRegion,
  onRegionChange,
  onRefresh,
  isRefreshing,
  onExportReport,
}: DashboardHeaderProps) {
  // Live IST Clock
  const [timeStr, setTimeStr] = React.useState<string>("");

  React.useEffect(() => {
    function updateClock() {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      setTimeStr(`${now.toLocaleString("en-IN", options)} IST`);
    }
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const selectedRegionName =
    selectedRegion === "ALL"
      ? "All India (National)"
      : INDIAN_STATES.find((s) => s.code === selectedRegion)?.name ?? selectedRegion;

  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-[#D39858] bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-5 sm:p-6 shadow-xl border border-[#85431E]/40 text-[#1C0B08]">
      {/* Top branding bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Title & Live indicator */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1C0A07] text-[#D39858] shadow-lg shadow-black/30 border border-[#85431E]/50">
            <Shield className="h-6 w-6 text-[#FF9933]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="rakshak-brand-title text-xl sm:text-2xl font-black tracking-tight font-sans">
                <span className="text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">RAKSHAK-</span>
                <span className="brand-x font-black text-black text-[#000000] drop-shadow-[0_1px_3px_rgba(0,0,0,0.3)]">X</span>
              </h1>
              <span className="flex items-center gap-1.5 rounded-full border border-[#166534]/50 bg-[#166534]/20 px-2.5 py-0.5 text-[10px] font-extrabold shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#166534] animate-ping-slow" aria-hidden="true" />
                <span>NEOC <span className="text-[#166534] font-black live-text">LIVE</span></span>
              </span>
            </div>
            <p className="text-xs text-[#34150F] font-bold">
              National Emergency Operations Centre • Real-Time Multi-Hazard Intelligence Grid
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Region selector dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 rounded-xl">
                <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
                <span className="max-w-[140px] truncate font-semibold">{selectedRegionName}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto w-56 liquid-glass-elevated border-border rounded-2xl p-1.5 shadow-2xl">
              <DropdownMenuLabel className="text-xs font-bold text-muted-foreground">Select Jurisdiction</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-border/60" />
              <DropdownMenuItem onClick={() => onRegionChange("ALL")} className="rounded-xl">
                <span className={selectedRegion === "ALL" ? "font-bold text-primary" : "font-medium"}>
                  All India (National Grid)
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-border/60" />
              {INDIAN_STATES.map((state) => (
                <DropdownMenuItem key={state.code} onClick={() => onRegionChange(state.code)} className="rounded-xl">
                  <span className={selectedRegion === state.code ? "font-bold text-primary" : "font-medium"}>
                    {state.name} {"type" in state && (state as any).type === "UT" ? "(UT)" : ""}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Manual Refresh */}
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            loading={isRefreshing}
            title="Refresh National Data Feeds"
            aria-label="Refresh National Data Feeds"
            className="rounded-xl"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh Grid</span>
          </Button>

          {/* Export Report */}
          <Button variant="secondary" size="sm" onClick={onExportReport} className="gap-2 rounded-xl">
            <Download className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">SitRep PDF</span>
          </Button>
        </div>
      </div>

      {/* Status Meta Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#85431E]/30 pt-3 text-xs text-[#34150F]">
        {/* Real-time Clock */}
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-[#1C0A07]" aria-hidden="true" />
          <span className="font-mono text-[#111111] font-black tracking-tight">{timeStr || "Loading IST Clock…"}</span>
        </div>

        {/* System & Data status */}
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold">
          <span className="flex items-center gap-1.5 text-emerald-950 font-black">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-900" aria-hidden="true" />
            18/18 National Telemetry Feeds Active (IMD, CWC, NCS, ISRO)
          </span>
          <span className="hidden md:inline text-[#85431E]">•</span>
          <span className="hidden md:inline text-[#34150F] font-black">NDMA / MHA Govt of India</span>
        </div>
      </div>
    </div>
  );
}
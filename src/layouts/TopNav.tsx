import * as React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Bell, Search, Menu, Shield, MapPin, Building2, AlertTriangle, X, Radio, Siren, HelpCircle } from "lucide-react";
import { useUiStore, useAlertsStore } from "@/stores";
import { useNotificationStore } from "@/stores/notificationStore";
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/ui/search-bar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LanguageSelector } from "@/components/LanguageSelector";
import { env } from "@/lib/env";
import { toast } from "@/stores/toastStore";
import { INDIAN_STATES } from "@/data/constants";

// Known Indian focal locations & hubs
const REAL_LOCATIONS = [
  { name: "Bhubaneswar", state: "Odisha", type: "City Hub", coords: [85.8245, 20.2961] as [number, number], zoom: 11 },
  { name: "Cuttack", state: "Odisha", type: "City Hub", coords: [85.8789, 20.4625] as [number, number], zoom: 11 },
  { name: "Delhi (NCT)", state: "Delhi", type: "National Capital", coords: [77.209, 28.6139] as [number, number], zoom: 10 },
  { name: "Mumbai", state: "Maharashtra", type: "City Hub", coords: [72.8777, 19.076] as [number, number], zoom: 10 },
  { name: "Kolkata", state: "West Bengal", type: "City Hub", coords: [88.3639, 22.5726] as [number, number], zoom: 10 },
  { name: "Silchar (Barak Valley)", state: "Assam", type: "Flood Zone", coords: [92.7789, 24.8333] as [number, number], zoom: 11 },
  { name: "AIIMS Bhubaneswar", state: "Odisha", type: "Hospital", coords: [85.7766, 20.2285] as [number, number], zoom: 14 },
  { name: "SCB Medical College & Hospital", state: "Odisha", type: "Hospital", coords: [85.8789, 20.4792] as [number, number], zoom: 14 },
  { name: "Capital District Hospital", state: "Odisha", type: "Hospital", coords: [85.8239, 20.2608] as [number, number], zoom: 14 },
  { name: "Naraj Cyclone Shelter", state: "Odisha", type: "Shelter", coords: [85.7595, 20.462] as [number, number], zoom: 14 },
  { name: "State Emergency Operations Centre (SEOC)", state: "Odisha", type: "Command Center", coords: [85.825, 20.2965] as [number, number], zoom: 14 },
];

export function TopNav() {
  const { setSidebarMobileOpen, setCrisisCrewOpen, setEmergencySosOpen, setHelpGuideOpen } = useUiStore();
  const { getUnreadCount } = useNotificationStore();
  const unreadCount = getUnreadCount();

  const setSearchQuery = useAlertsStore((state) => state.setSearchQuery);
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);
  const [isNotifOpen, setIsNotifOpen] = React.useState(false);
  const searchRef = React.useRef<HTMLDivElement>(null);

  // Search Results
  const searchResults = React.useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();

    // 1. Match State List
    const matchedStates = INDIAN_STATES
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.capital.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q)
      )
      .map((s) => ({
        id: s.code,
        title: s.name,
        subtitle: `Capital: ${s.capital} (${s.code})`,
        type: "State",
        coords: [78.9629, 20.5937] as [number, number],
        zoom: 7,
      }));

    // 2. Match Real Locations / Facilities
    const matchedLocations = (Array.isArray(REAL_LOCATIONS) ? REAL_LOCATIONS : [])
      .filter(
        (loc) =>
          (loc?.name || "").toLowerCase().includes(q) ||
          (loc?.state || "").toLowerCase().includes(q) ||
          (loc?.type || "").toLowerCase().includes(q)
      ).map((loc) => ({
        id: loc.name,
        title: loc.name,
        subtitle: `${loc.type} • ${loc.state}`,
        type: loc.type,
        coords: loc.coords,
        zoom: loc.zoom,
      }));

    return [...matchedLocations, ...matchedStates].slice(0, 8);
  }, [search]);

  const handleSelectResult = (item: { title: string; coords: [number, number]; zoom: number }) => {
    setSearchQuery(item.title);
    setSearch("");
    setIsOpen(false);

    toast.success(`Selected ${item.title}`);
    if (location.pathname !== "/alerts" && location.pathname !== "/dashboard") {
      navigate("/alerts");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && searchResults.length > 0) {
      handleSelectResult(searchResults[0]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  // Close search suggestions on click outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#85431E]/40 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] backdrop-blur-2xl px-4 sm:px-6 shadow-[0_4px_20px_rgba(133,67,30,0.18),inset_0_1px_2px_rgba(255,255,255,0.65)] text-[#111111] relative"
      role="banner"
    >
      {/* Specular top highlight line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent" />

      {/* Mobile menu toggle */}
      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden rounded-xl hover:bg-black/10 text-[#111111]"
        onClick={() => setSidebarMobileOpen(true)}
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
      >
        <Menu className="h-4 w-4 text-[#111111]" />
      </Button>

      {/* Platform name — mobile only */}
      <div className="flex items-center gap-2 md:hidden">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E120D] border border-[#85431E]/40 shadow-sm" aria-hidden="true">
          <Shield className="h-3.5 w-3.5 text-[#D39858]" />
        </div>
        <span className="text-sm font-black tracking-tight text-[#111111]">{env.appName}</span>
      </div>

      {/* Global search — desktop with auto-suggestions */}
      <div ref={searchRef} className="relative hidden md:flex md:flex-1 md:max-w-md">
        <SearchBar
          id="global-search"
          value={search}
          onChange={(val) => {
            setSearch(val);
            setIsOpen(Boolean(val.trim()));
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search alerts, states, hospitals, cities..."
          rightElement={
            search ? (
              <button
                onClick={() => {
                  setSearch("");
                  setIsOpen(false);
                }}
                className="text-[#34150F] hover:text-black mr-1 p-1"
                aria-label="Clear search query"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="hidden rounded-md border border-[#85431E]/40 bg-[#1C0A07]/90 px-1.5 py-0.5 text-[10px] font-mono text-[#D39858] sm:inline font-black">
                Enter
              </kbd>
            )
          }
          containerClassName="w-full"
        />

        {/* Global Search Dropdown */}
        {isOpen && (
          <div className="absolute left-0 right-0 top-11 z-50 rounded-2xl border border-[#85431E]/40 bg-[#2E120D] backdrop-blur-2xl p-2 shadow-2xl max-h-72 overflow-y-auto space-y-1 animate-scale-in">
            {searchResults.length > 0 ? (
              searchResults.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  onClick={() => handleSelectResult(item)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors hover:bg-[#85431E]/40 hover:text-white focus:bg-[#85431E]/40 focus:outline-none text-[#F5E6D3]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.type === "Hospital" ? (
                      <Building2 className="h-4 w-4 text-destructive shrink-0" />
                    ) : item.type === "Shelter" ? (
                      <Building2 className="h-4 w-4 text-[#D39858] shrink-0" />
                    ) : item.type === "Flood Zone" ? (
                      <AlertTriangle className="h-4 w-4 text-severity-critical shrink-0" />
                    ) : (
                      <MapPin className="h-4 w-4 text-[#D39858] shrink-0" />
                    )}
                    <div className="truncate">
                      <p className="font-black text-white truncate">{item.title}</p>
                      <p className="text-[10px] text-[#D9C4B2] font-semibold truncate">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-[#1C0A07] px-2 py-0.5 text-[10px] font-black text-[#D39858] shrink-0 border border-[#85431E]/40">
                    {item.type}
                  </span>
                </button>
              ))
            ) : (
              <div className="py-6 text-center text-xs text-[#D9C4B2] font-bold">
                <p>No matching locations found for "{search}"</p>
                <p className="mt-1 text-[11px] text-[#D39858]">Try searching for "Odisha", "Bhubaneswar", "Assam", "Hospital"...</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Controls & Services */}
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
        {/* Help / Getting Started Guide Button */}
        <button
          type="button"
          onClick={() => setHelpGuideOpen(true)}
          aria-label="Help & Getting Started"
          title="Help & Getting Started"
          className="group relative flex h-8 w-8 items-center justify-center rounded-full border border-[#85431E]/50 bg-gradient-to-br from-[#FFF4E5] via-[#E8B478] to-[#D39858] text-[#111111] shadow-[0_2px_6px_rgba(133,67,30,0.2),inset_0_1px_1.5px_rgba(255,255,255,0.75)] backdrop-blur-md transition-all duration-200 hover:scale-110 hover:border-[#85431E]/80 hover:shadow-[0_4px_12px_rgba(133,67,30,0.35),inset_0_1px_2px_rgba(255,255,255,0.9)] active:scale-95 cursor-pointer select-none"
        >
          <HelpCircle className="h-4 w-4 text-[#111111] stroke-[2.5] transition-transform duration-200 group-hover:rotate-12" />
        </button>

        {/* Day / Night Animated Theme Toggle */}
        <ThemeToggle compact />

        {/* EMERGENCY SOS Button / Panel Control */}
        <button
          type="button"
          onClick={() => setEmergencySosOpen(true)}
          aria-label="Open Emergency SOS Services (Police 100, Fire 101, Ambulance 108, Unified 112)"
          className="group relative flex items-center gap-1.5 sm:gap-2 rounded-xl border border-[#85431E]/60 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] p-1.5 sm:px-3 sm:py-1.5 shadow-[0_2px_8px_rgba(133,67,30,0.25),inset_0_1px_1.5px_rgba(255,255,255,0.7)] backdrop-blur-md transition-all hover:scale-[1.03] hover:border-red-600/70 active:scale-95 cursor-pointer text-left select-none"
        >
          {/* Red Emergency Pulse Icon */}
          <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-red-600 text-white shadow-md shadow-red-600/40 border border-red-400/40">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-lg bg-red-500 opacity-60" />
            <Siren className="relative h-3.5 w-3.5 text-white stroke-[2.5]" />
          </span>

          <div className="hidden sm:flex flex-col leading-none">
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-black tracking-tight text-[#111111] uppercase">
                EMERGENCY SOS
              </span>
            </div>
            <span className="text-[9px] font-bold text-[#451A03]">
              Emergency Services
            </span>
          </div>
        </button>

        {/* Global Multilingual Language Selector — Tablet & Desktop */}
        <div className="hidden sm:block">
          <LanguageSelector compact />
        </div>

        {/* Real Disaster Notifications Bell & Dropdown */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`View notifications (${unreadCount} unread)`}
            id="notifications-btn"
            onClick={() => setIsNotifOpen((prev) => !prev)}
            aria-expanded={isNotifOpen}
            className={`rounded-xl hover:bg-black/15 text-[#111111] relative transition-all ${
              isNotifOpen ? "bg-black/15 border border-[#85431E]/50 shadow-inner" : ""
            }`}
          >
            <Bell className="h-4 w-4 text-[#111111]" />
          </Button>

          {/* Dynamic Unread Badge */}
          {unreadCount > 0 && (
            <span
              className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-red-600 text-[9px] font-black text-white pointer-events-none shadow-md shadow-red-600/50 animate-pulse"
              aria-hidden="true"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}

          {/* Interactive Gold-Plated Disaster Notification Dropdown */}
          <NotificationDropdown
            isOpen={isNotifOpen}
            onClose={() => setIsNotifOpen(false)}
          />
        </div>

        {/* User menu — CRISIS CREW with Official Logo */}
        <button
          id="user-menu-btn"
          aria-label="View Crisis Crew Information"
          type="button"
          onClick={() => setCrisisCrewOpen(true)}
          className="flex items-center gap-2 rounded-2xl border border-black/20 bg-black/10 p-1 sm:p-1.5 sm:pr-3.5 transition-all hover:border-black/40 hover:bg-black/15 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black backdrop-blur-md shadow-sm cursor-pointer"
        >
          <div
            className="relative flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/30 bg-slate-950 shadow-md shadow-black/30 transition-transform duration-200 hover:scale-105"
            aria-hidden="true"
          >
            <img
              src="/crisis_crew_logo.png"
              alt="CRISIS CREW Official Logo"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-black tracking-wider text-[#111111] uppercase">CRISIS CREW</p>
          </div>
        </button>
      </div>
    </header>
  );
}


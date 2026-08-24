import * as React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Bell, Menu, Shield, MapPin, Building2, AlertTriangle, X, Siren, HelpCircle, Zap } from "lucide-react";
import { useUiStore, useAlertsStore } from "@/stores";
import { useNotificationStore } from "@/stores/notificationStore";
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/ui/search-bar";
import { LanguageSelector } from "@/components/LanguageSelector";
import { env } from "@/lib/env";
import { toast } from "@/stores/toastStore";
import { INDIAN_STATES } from "@/data/constants";
import { VoiceAssistantButton, VoiceAssistantModal } from "@/components/voice";
import { announceAction } from "@/services/voice";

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
  const { setSidebarMobileOpen, setCrisisCrewOpen, setEmergencySosOpen, setHelpGuideOpen, simpleMode, toggleSimpleMode } = useUiStore();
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
      className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 sm:gap-3 border-b border-black/20 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3 sm:px-5 shadow-[0_4px_20px_rgba(133,67,30,0.18),inset_0_1px_1.5px_rgba(255,255,255,0.65)] text-black relative select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      role="banner"
    >
      {/* Specular top highlight line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent" />

      {/* Mobile menu toggle */}
      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden rounded-xl hover:brightness-105 text-black border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] shadow-xs cursor-pointer"
        onClick={() => setSidebarMobileOpen(true)}
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
      >
        <Menu className="h-4 w-4 text-black" />
      </Button>

      {/* Platform name — mobile only */}
      <div className="flex items-center gap-2 md:hidden">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-[#E8C89A] shadow-xs border border-black/30" aria-hidden="true">
          <Shield className="h-3.5 w-3.5 text-[#E8C89A]" />
        </div>
        <span className="text-sm font-black tracking-tight text-black">{env.appName}</span>
      </div>

      {/* =========================================================================
          ITEM 1: SEARCH BAR (Solid Gold Metallic Plate + Black Typography)
         ========================================================================= */}
      <div ref={searchRef} className="relative hidden md:flex md:flex-1 md:max-w-md min-w-[200px]">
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
                className="text-black/80 hover:text-black mr-1 p-1 cursor-pointer"
                aria-label="Clear search query"
              >
                <X className="h-3.5 w-3.5 text-black" />
              </button>
            ) : (
              <kbd className="hidden rounded-md border border-black/25 bg-black/10 px-1.5 py-0.5 text-[10px] font-mono text-black sm:inline font-bold">
                Enter
              </kbd>
            )
          }
          className="bg-black/10 border-black/30 text-black placeholder:text-black/65 shadow-inner focus-visible:ring-black focus-visible:border-black font-bold"
          containerClassName="w-full"
        />

        {/* Global Search Suggestions Dropdown */}
        {isOpen && (
          <div
            className="absolute left-0 right-0 top-11 z-50 rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 shadow-2xl max-h-72 overflow-y-auto space-y-1 animate-scale-in text-black backdrop-blur-md"
            style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
          >
            {searchResults.length > 0 ? (
              searchResults.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  onClick={() => handleSelectResult(item)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors hover:bg-black/10 hover:text-black focus:bg-black/10 focus:outline-none text-black cursor-pointer font-bold"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.type === "Hospital" ? (
                      <Building2 className="h-4 w-4 text-red-700 shrink-0" />
                    ) : item.type === "Shelter" ? (
                      <Building2 className="h-4 w-4 text-amber-900 shrink-0" />
                    ) : item.type === "Flood Zone" ? (
                      <AlertTriangle className="h-4 w-4 text-amber-800 shrink-0" />
                    ) : (
                      <MapPin className="h-4 w-4 text-black shrink-0" />
                    )}
                    <div className="truncate">
                      <p className="font-bold text-black truncate">{item.title}</p>
                      <p className="text-[10px] text-black/85 font-semibold truncate">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-black/10 px-2 py-0.5 text-[10px] font-bold text-black shrink-0 border border-black/20">
                    {item.type}
                  </span>
                </button>
              ))
            ) : (
              <div className="py-5 text-center text-xs text-black">
                <p className="font-bold">No matching locations found for "{search}"</p>
                <p className="mt-1 text-[11px] text-black/80">Try searching for "Odisha", "Bhubaneswar", "Assam", "Hospital"...</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Controls & Navigation Buttons in Exact Order (Solid Gold Metallic Plates) */}
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* =========================================================================
            ITEM 0: VOICE ASSISTANT BUTTON (Whiskey Sour Golden Glass with Lightning Slide)
           ========================================================================= */}
        <VoiceAssistantButton />

        {/* =========================================================================
            ITEM 1: HELP DESK BUTTON (Prominent '?' Symbol, Solid Gold Metal Plate)
           ========================================================================= */}
        <button
          type="button"
          onClick={() => {
            setHelpGuideOpen(true);
            announceAction("Help section opened.");
          }}
          aria-label="Help Desk"
          title="Help Desk & System Guide"
          className="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black hover:brightness-105 active:scale-95 cursor-pointer select-none shrink-0 shadow-xs"
        >
          <span className="text-base font-black leading-none text-black select-none group-hover:scale-110 transition-transform">
            ?
          </span>
        </button>

        {/* =========================================================================
            ITEM 2: SIMPLE MODE BUTTON (Solid Gold Metal Plate)
           ========================================================================= */}
        <button
          type="button"
          onClick={() => {
            toggleSimpleMode();
            const next = !simpleMode;
            toast.info(next ? "Simple Emergency Mode Enabled" : "Standard Command Mode Restored");
            announceAction(next ? "Simple Mode activated." : "Standard Command Mode restored.");
          }}
          aria-label={simpleMode ? "Exit Simple Mode" : "Switch to Simple Mode"}
          title={simpleMode ? "Exit Simple Mode" : "Switch to Simple Mode"}
          className={`group relative flex h-9 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-black transition-all duration-200 cursor-pointer select-none active:scale-95 shrink-0 ${
            simpleMode
              ? "border-black bg-black text-[#E8C89A] shadow-sm"
              : "border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black hover:brightness-105 shadow-xs"
          }`}
        >
          <Zap
            className={`h-4 w-4 stroke-[2.2] transition-transform duration-200 group-hover:scale-110 shrink-0 ${
              simpleMode ? "text-[#E8C89A] fill-[#E8C89A]" : "text-black"
            }`}
          />
          <span className="hidden xl:inline text-xs font-black uppercase tracking-wider">
            SIMPLE MODE
          </span>
        </button>

        {/* =========================================================================
            ITEM 3: EMERGENCY SOS BUTTON (High-Visibility Red Gold-Accented Plate)
           ========================================================================= */}
        <button
          type="button"
          onClick={() => {
            setEmergencySosOpen(true);
            announceAction("Emergency SOS activated.");
          }}
          aria-label="Emergency SOS (Police 100, Fire 101, Ambulance 108, Unified 112)"
          title="Open Emergency SOS Hotline & Dispatch"
          className="group relative flex h-9 items-center gap-1.5 sm:gap-2 rounded-xl border border-[#8A2B18] bg-gradient-to-r from-red-700 via-red-600 to-rose-700 px-2.5 sm:px-3.5 shadow-md shadow-red-700/30 transition-all duration-200 hover:scale-[1.03] active:scale-95 cursor-pointer text-white select-none shrink-0 overflow-hidden"
        >
          {/* Subtle pulse */}
          <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 opacity-30 animate-pulse pointer-events-none" />

          {/* Emergency Siren Icon */}
          <span className="relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-black/20 text-white shadow-xs">
            <Siren className="h-3.5 w-3.5 text-white stroke-[2.5]" />
          </span>

          <span className="relative text-xs font-black tracking-wider text-white uppercase drop-shadow-xs">
            EMERGENCY SOS
          </span>
        </button>

        {/* =========================================================================
            ITEM 4: LANGUAGE SELECTOR (Solid Gold Metal Plate)
           ========================================================================= */}
        <div className="hidden sm:block">
          <LanguageSelector compact />
        </div>

        {/* =========================================================================
            ITEM 5: NOTIFICATIONS BELL & DROPDOWN (Solid Gold Metal Plate)
           ========================================================================= */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`View notifications (${unreadCount} unread)`}
            id="notifications-btn"
            onClick={() => setIsNotifOpen((prev) => !prev)}
            aria-expanded={isNotifOpen}
            className={`h-9 w-9 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 text-black relative transition-all cursor-pointer shadow-xs ${
              isNotifOpen ? "border-black bg-black/15 shadow-inner" : ""
            }`}
          >
            <Bell className="h-4 w-4 text-black stroke-[2.2]" />
          </Button>

          {/* Dynamic Unread Badge */}
          {unreadCount > 0 && (
            <span
              className="absolute -right-1 -top-1 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-red-600 text-[9px] font-black text-white pointer-events-none shadow-md shadow-red-600/60 animate-pulse border border-white"
              aria-hidden="true"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}

          {/* Interactive Disaster Notification Dropdown */}
          <NotificationDropdown
            isOpen={isNotifOpen}
            onClose={() => setIsNotifOpen(false)}
          />
        </div>

        {/* =========================================================================
            ITEM 6: CRISIS CREW BUTTON (Solid Gold Metal Plate)
           ========================================================================= */}
        <button
          id="user-menu-btn"
          aria-label="View Crisis Crew Information"
          type="button"
          onClick={() => setCrisisCrewOpen(true)}
          className="flex h-9 items-center gap-2 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-2 sm:px-2.5 transition-all duration-200 hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black shadow-xs cursor-pointer select-none shrink-0"
        >
          <div
            className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/30 bg-black shadow-xs transition-transform duration-200 hover:scale-105"
            aria-hidden="true"
          >
            <img
              src="/crisis_crew_logo.png"
              alt="CRISIS CREW Official Logo"
              className="h-full w-full object-cover"
            />
          </div>
          <span className="hidden md:inline text-xs font-black tracking-wider text-black uppercase">
            CRISIS CREW
          </span>
        </button>
      </div>

      {/* RAKSHAK-X Interactive Voice Assistant Panel Modal */}
      <VoiceAssistantModal />
    </header>
  );
}

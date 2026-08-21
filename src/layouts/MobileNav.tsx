import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Map, Bell, AlertTriangle, CloudRain, Waves,
  Activity, Flame, Building2, Users, BarChart3, Shield, Settings,
  User, Zap, X, Siren,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

const ALL_NAV: NavItem[] = [
  { label: "Dashboard",      href: "/dashboard",     icon: LayoutDashboard },
  { label: "Live Map",       href: "/live-map",      icon: Map },
  { label: "Analytics",      href: "/analytics",     icon: BarChart3 },
  { label: "Incident History", href: "/flood-history", icon: Waves },
  { label: "Alerts",         href: "/alerts",        icon: Bell },
  { label: "Hazards",        href: "/hazards",       icon: AlertTriangle },
  { label: "Weather",        href: "/weather",       icon: CloudRain },
  { label: "Rivers",         href: "/rivers",        icon: Waves },
  { label: "Earthquakes",    href: "/earthquakes",   icon: Activity },
  { label: "Forest Fires",   href: "/fires",         icon: Flame },
  { label: "Infrastructure", href: "/infrastructure", icon: Building2 },
  { label: "Crowd Reports",  href: "/crowd-reports", icon: Users },
  { label: "Authorities",    href: "/authorities",   icon: Shield },
  { label: "Settings",       href: "/settings",      icon: Settings },
  { label: "Profile",        href: "/profile",       icon: User },
];

interface MobileNavItemProps {
  href: string;
  icon: React.ElementType;
  label: string;
  badge?: number;
  onClose: () => void;
}

function MobileNavItem({ href, icon: Icon, label, badge, onClose }: MobileNavItemProps) {
  const location = useLocation();
  const isActive = location.pathname === href || (href !== "/" && location.pathname.startsWith(href));

  return (
    <NavLink
      to={href}
      onClick={onClose}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold",
        "transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#85431E]",
        isActive
          ? "bg-[#2E120D] text-white border border-[#85431E]/60 shadow-md"
          : "text-[#34150F] hover:bg-[#85431E]/20 hover:text-black",
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0 transition-transform group-hover:scale-110", isActive ? "text-[#FF9933]" : "text-[#34150F]")} aria-hidden="true" />
      <span className="flex-1">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-severity-critical px-1 text-[10px] font-extrabold text-white">
          {badge}
        </span>
      )}
    </NavLink>
  );
}

export function MobileNav() {
  const { sidebarMobileOpen, setSidebarMobileOpen } = useUiStore();

  if (!sidebarMobileOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/70 backdrop-blur-md md:hidden animate-fade-in"
        onClick={() => setSidebarMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className="fixed inset-y-0 left-0 z-50 flex w-76 max-w-[85vw] flex-col border-r border-[#85431E]/40 bg-[#D39858] bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] shadow-2xl md:hidden animate-slide-in-left text-[#1C0B08]"
      >
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b border-[#85431E]/30 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#2E120D] border border-[#85431E]/40 shadow-sm" aria-hidden="true">
              <Zap className="h-3.5 w-3.5 text-[#D39858]" />
            </div>
            <div className="leading-tight">
              <p className="text-[12px] font-black tracking-wider">
                <span className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">RAKSHAK-</span>
                <span className="text-black text-[#000000] font-black drop-shadow-[0_1px_3px_rgba(0,0,0,0.3)]">X</span>
              </p>
              <p className="text-[9px] font-extrabold uppercase tracking-widest text-[#85431E]">Disaster Grid</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <button
              onClick={() => setSidebarMobileOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-xl p-1.5 text-[#34150F] hover:bg-[#85431E]/20 hover:text-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#85431E]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Nav */}
        <ScrollArea className="flex-1 py-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1 px-3">
            {ALL_NAV.map((item) => (
              <MobileNavItem
                key={item.href}
                href={item.href}
                icon={item.icon}
                label={item.label}
                badge={"badge" in item ? item.badge : undefined}
                onClose={() => setSidebarMobileOpen(false)}
              />
            ))}
          </nav>
        </ScrollArea>

        {/* Quick Action Buttons: Emergency SOS & Crisis Crew */}
        <div className="border-t border-[#85431E]/30 p-3 space-y-2">
          {/* Emergency SOS Mobile Button */}
          <button
            type="button"
            onClick={() => {
              setSidebarMobileOpen(false);
              useUiStore.getState().setEmergencySosOpen(true);
            }}
            className="flex w-full items-center gap-3 rounded-2xl border border-red-600/50 bg-gradient-to-r from-red-600/15 via-[#E8B478]/50 to-[#D39858]/50 p-2.5 transition-all hover:scale-[1.01] active:scale-95 shadow-sm text-left"
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-md shadow-red-600/40 border border-red-400/40">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-xl bg-red-500 opacity-60" />
              <Siren className="relative h-4 w-4 text-white stroke-[2.5]" />
            </div>
            <div className="text-left">
              <p className="text-xs font-black tracking-wider text-[#111111] uppercase">EMERGENCY SOS</p>
              <p className="text-[10px] font-bold text-red-950">Police (100) • Fire (101) • 112</p>
            </div>
          </button>

          {/* Crisis Crew Mobile Button */}
          <button
            type="button"
            onClick={() => {
              setSidebarMobileOpen(false);
              useUiStore.getState().setCrisisCrewOpen(true);
            }}
            className="flex w-full items-center gap-3 rounded-2xl border border-black/20 bg-black/10 p-2.5 transition-all hover:bg-black/20 active:scale-95 shadow-sm"
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/30 bg-slate-950 shadow-sm">
              <img
                src="/crisis_crew_logo.png"
                alt="Crisis Crew Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="text-left">
              <p className="text-xs font-black tracking-wider text-black uppercase">CRISIS CREW</p>
              <p className="text-[10px] font-bold text-[#85431E]">The Team Behind RAKSHAK-X</p>
            </div>
          </button>
        </div>
      </div>
    </>
  );
}


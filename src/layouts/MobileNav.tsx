import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Map,
  Bell,
  AlertTriangle,
  CloudRain,
  Waves,
  Activity,
  Flame,
  Building2,
  Users,
  SlidersHorizontal,
  BarChart3,
  Boxes,
  Shield,
  Settings,
  User,
  Zap,
  X,
  Siren,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores";
import { ScrollArea } from "@/components/ui/scroll-area";
import "./sidebar-metallic.css";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

interface NavSection {
  section: string;
  items: NavItem[];
}

const ALL_NAV_SECTIONS: NavSection[] = [
  {
    section: "COMMAND & INTELLIGENCE",
    items: [
      { label: "Dashboard",                href: "/dashboard",        icon: LayoutDashboard },
      { label: "Live Map",                 href: "/live-map",         icon: Map },
      { label: "Alerts",                   href: "/alerts",           icon: Bell },
      { label: "Incident History",         href: "/flood-history",    icon: Waves },
      { label: "Disaster Survival Guide",  href: "/survival-guide",   icon: BookOpen },
    ],
  },
  {
    section: "NATIONAL FEEDS & MODULES",
    items: [
      { label: "Weather",                  href: "/weather",          icon: CloudRain },
      { label: "Rivers",                   href: "/rivers",           icon: Waves },
      { label: "Earthquakes",              href: "/earthquakes",      icon: Activity },
      { label: "Forest Fires",             href: "/fires",            icon: Flame },
      { label: "Infrastructure",           href: "/infrastructure",   icon: Building2 },
      { label: "Crowd Reports",            href: "/crowd-reports",    icon: Users },
    ],
  },
  {
    section: "ANALYTICS & SIMULATOR",
    items: [
      { label: "Analytics",                href: "/analytics",        icon: BarChart3 },
      { label: "Simulator",                href: "/simulator",        icon: SlidersHorizontal },
    ],
  },
  {
    section: "ADMIN & OPERATIONS",
    items: [
      { label: "Authorities",              href: "/authorities",      icon: Shield },
      { label: "Settings",                 href: "/settings",         icon: Settings },
      { label: "Profile",                  href: "/profile",          icon: User },
    ],
  },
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
        "rakshak-nav-item group flex items-center gap-3 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold select-none text-black",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black",
        isActive && "is-active font-black",
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0 transition-transform group-hover:scale-110 text-black", isActive ? "scale-105" : "text-black/80")} aria-hidden="true" />
      <span className={cn("flex-1 truncate", isActive ? "text-black font-black" : "text-black/90 font-bold")}>{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white">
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
        className="fixed inset-0 z-40 bg-black/75 backdrop-blur-md md:hidden animate-fade-in"
        onClick={() => setSidebarMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className="rakshak-metallic-sidebar fixed inset-y-0 left-0 z-50 flex w-76 max-w-[85vw] flex-col shadow-2xl md:hidden animate-slide-in-left text-black select-none"
      >
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b border-black/15 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-black text-[#E8C89A] border border-black/30 shadow-sm" aria-hidden="true">
              <Zap className="h-3.5 w-3.5 text-[#E8C89A]" />
            </div>
            <div className="leading-tight">
              <p className="text-[12px] font-black tracking-wider text-black">
                <span>RAKSHAK-</span>
                <span className="text-black font-black">X</span>
              </p>
              <p className="text-[9px] font-black uppercase tracking-widest text-black/75">Disaster Grid</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarMobileOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-xl p-1.5 text-black hover:bg-black/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black"
            >
              <X className="h-4 w-4 text-black" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Nav */}
        <ScrollArea className="flex-1 py-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3 px-3">
            {ALL_NAV_SECTIONS.map((section) => (
              <div key={section.section} className="space-y-1">
                <p className="rakshak-section-header px-2">
                  {section.section}
                </p>
                <div className="flex flex-col gap-0.5">
                  {section.items.map((item) => (
                    <MobileNavItem
                      key={item.href}
                      href={item.href}
                      icon={item.icon}
                      label={item.label}
                      badge={"badge" in item ? item.badge : undefined}
                      onClose={() => setSidebarMobileOpen(false)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </ScrollArea>

        {/* Quick Action Buttons: Emergency SOS & Crisis Crew */}
        <div className="border-t border-black/15 p-3 space-y-2">
          {/* Emergency SOS Mobile Button */}
          <button
            type="button"
            onClick={() => {
              setSidebarMobileOpen(false);
              useUiStore.getState().setEmergencySosOpen(true);
            }}
            className="flex w-full items-center gap-3 rounded-2xl border border-red-500/80 bg-gradient-to-r from-red-600 to-rose-700 p-2.5 transition-all hover:scale-[1.01] active:scale-95 shadow-md shadow-red-600/30 text-left text-white"
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white shadow-xs border border-white/30">
              <Siren className="relative h-4 w-4 text-white stroke-[2.5]" />
            </div>
            <div className="text-left">
              <p className="text-xs font-black tracking-wider text-white uppercase">EMERGENCY SOS</p>
              <p className="text-[10px] font-bold text-white/90">Police (100) • Fire (101) • 112</p>
            </div>
          </button>

          {/* Crisis Crew Mobile Button */}
          <button
            type="button"
            onClick={() => {
              setSidebarMobileOpen(false);
              useUiStore.getState().setCrisisCrewOpen(true);
            }}
            className="flex w-full items-center gap-3 rounded-2xl border border-black/25 bg-white/45 p-2.5 transition-all hover:bg-white/70 active:scale-95 shadow-sm text-black"
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/30 bg-black shadow-sm">
              <img
                src="/crisis_crew_logo.png"
                alt="Crisis Crew Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="text-left">
              <p className="text-xs font-black tracking-wider text-black uppercase">CRISIS CREW</p>
              <p className="text-[10px] font-bold text-black/75">The Team Behind RAKSHAK-X</p>
            </div>
          </button>
        </div>
      </div>
    </>
  );
}


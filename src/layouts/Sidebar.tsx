import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Map, Bell, AlertTriangle, CloudRain, Waves,
  Activity, Flame, Building2, Users, BarChart3, Shield, Settings,
  User, ChevronLeft, ChevronRight, Zap, BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";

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

// ─── Nav structure ────────────────────────────────────────────────────────────
const NAV: NavSection[] = [
  {
    section: "Command & Intelligence",
    items: [
      { label: "Dashboard",      href: "/dashboard",     icon: LayoutDashboard },
      { label: "Live Map",       href: "/live-map",      icon: Map },
      { label: "Analytics",      href: "/analytics",     icon: BarChart3 },
      { label: "Incident History", href: "/flood-history", icon: Waves },
      { label: "Alerts",         href: "/alerts",        icon: Bell },
      { label: "Hazards",        href: "/hazards",       icon: AlertTriangle },
      { label: "Disaster Survival Guide", href: "/survival-guide", icon: BookOpen },
    ],
  },
  {
    section: "National Feeds & Modules",
    items: [
      { label: "Weather",        href: "/weather",        icon: CloudRain },
      { label: "Rivers",         href: "/rivers",         icon: Waves },
      { label: "Earthquakes",    href: "/earthquakes",    icon: Activity },
      { label: "Forest Fires",   href: "/fires",          icon: Flame },
      { label: "Infrastructure", href: "/infrastructure", icon: Building2 },
      { label: "Crowd Reports",  href: "/crowd-reports",  icon: Users },
    ],
  },
  {
    section: "Admin & Operations",
    items: [
      { label: "Authorities",    href: "/authorities",    icon: Shield },
      { label: "Settings",       href: "/settings",       icon: Settings },
      { label: "Profile",        href: "/profile",        icon: User },
    ],
  },
];

// ─── NavItem ──────────────────────────────────────────────────────────────────

interface NavItemProps {
  href: string;
  icon: React.ElementType;
  label: string;
  badge?: number;
  collapsed: boolean;
}

function SidebarNavItem({ href, icon: Icon, label, badge, collapsed }: NavItemProps) {
  const location = useLocation();
  const isActive = location.pathname === href || (href !== "/" && location.pathname.startsWith(href));

  const content = (
    <NavLink
      to={href}
      aria-label={label}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs sm:text-sm font-black",
        "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black",
        isActive
          ? "bg-[#2E120D] text-white shadow-md border border-[#85431E]/60 font-black backdrop-blur-md"
          : "text-black hover:bg-black/10 hover:text-black hover:border hover:border-black/20 hover:translate-x-0.5",
        collapsed && "justify-center px-2 hover:translate-x-0",
      )}
    >
      {/* Active Glowing Indicator Pill — Saffron / Warm Gold */}
      {isActive && (
        <span
          className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-[#FF9933] shadow-[0_0_10px_#FF9933]"
          aria-hidden="true"
        />
      )}

      <Icon
        className={cn(
          "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
          isActive ? "text-[#FF9933] scale-105" : "text-black group-hover:text-black",
        )}
        aria-hidden="true"
      />

      {!collapsed && <span className="flex-1 truncate">{label}</span>}

      {!collapsed && badge !== undefined && badge > 0 && (
        <span
          className="flex h-4 min-w-4 items-center justify-center rounded-full bg-severity-critical px-1 text-[10px] font-black text-white shadow-sm shadow-severity-critical/40"
          aria-label={`${badge} unread`}
        >
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </NavLink>
  );

  if (collapsed) {
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent side="right" className="flex items-center gap-2 bg-[#2E120D] border border-[#85431E]/40 text-white font-bold shadow-xl">
          {label}
          {badge !== undefined && badge > 0 && (
            <span className="rounded-full bg-severity-critical px-1.5 text-[10px] font-black text-white">
              {badge}
            </span>
          )}
        </TooltipContent>
      </Tooltip>
    );
  }

  return content;
}

// ─── Section label ────────────────────────────────────────────────────────────

function SectionLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) return <div className="my-2.5 h-px bg-black/20 mx-2" aria-hidden="true" />;
  return (
    <p className="mt-4 mb-1.5 px-3 text-[10px] font-black uppercase tracking-widest text-black">
      {label}
    </p>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUiStore();

  return (
    <TooltipProvider>
      <aside
        className={cn(
          "flex h-screen flex-col border-r border-[#85431E]/30 bg-[#D39858] bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] backdrop-blur-2xl z-20 shadow-2xl text-black",
          "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          sidebarCollapsed ? "w-[60px]" : "w-[224px]",
        )}
        aria-label="Primary navigation"
      >
        {/* Logo Branding */}
        <div className={cn("flex h-14 items-center border-b border-[#85431E]/30 px-3.5", sidebarCollapsed && "justify-center")}>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#2E120D] border border-[#85431E]/40 shadow-md shadow-black/30"
              aria-hidden="true"
            >
              <Zap className="h-4 w-4 text-[#D39858]" />
            </div>
            {!sidebarCollapsed && (
              <div className="leading-tight">
                <p className="text-[13px] font-black tracking-wider">
                  <span className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">RAKSHAK-</span>
                  <span className="text-black text-[#000000] font-black drop-shadow-[0_1px_3px_rgba(0,0,0,0.3)]">X</span>
                </p>
                <p className="text-[9px] font-black uppercase tracking-widest text-black">Disaster Grid</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <ScrollArea className="flex-1 py-2">
          <nav aria-label="Main navigation" className="px-2 space-y-0.5">
            {NAV.map((group) => (
              <div key={group.section} className={cn(group.section === "Command & Intelligence" && "rounded-2xl p-1 bg-black/5 border border-black/10 mb-2")}>
                <SectionLabel label={group.section} collapsed={sidebarCollapsed} />
                <div className="flex flex-col gap-0.5">
                  {group.items.map((item) => (
                    <SidebarNavItem
                      key={item.href}
                      href={item.href}
                      icon={item.icon}
                      label={item.label}
                      badge={"badge" in item ? item.badge : undefined}
                      collapsed={sidebarCollapsed}
                    />
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </ScrollArea>

        {/* Collapse toggle */}
        <div className="border-t border-[#85431E]/30 p-2">
          <button
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!sidebarCollapsed}
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-xl p-2",
              "text-xs font-black text-black transition-all duration-200",
              "hover:bg-black/10 hover:text-black hover:border hover:border-black/20",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black",
            )}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4 text-black" aria-hidden="true" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 text-black" aria-hidden="true" />
                <span>Collapse Dock</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </TooltipProvider>
  );
}


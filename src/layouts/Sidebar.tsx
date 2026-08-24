import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Map,
  Bell,
  CloudRain,
  Waves,
  Activity,
  Flame,
  Building2,
  Users,
  SlidersHorizontal,
  BarChart3,
  Shield,
  Settings,
  User,
  ChevronLeft,
  ChevronRight,
  Zap,
  BookOpen,
  Truck,
  LifeBuoy,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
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

// ─── Exact 19 Nav Items across 4 Sections ──────────────────────────────────────
const NAV: NavSection[] = [
  {
    section: "COMMAND & INTELLIGENCE",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Live Map", href: "/live-map", icon: Map },
      { label: "Alerts", href: "/alerts", icon: Bell },
      { label: "Incident History", href: "/flood-history", icon: Waves },
      { label: "Disaster Survival Guide", href: "/survival-guide", icon: BookOpen },
    ],
  },
  {
    section: "NATIONAL FEEDS & MODULES",
    items: [
      { label: "Weather", href: "/weather", icon: CloudRain },
      { label: "Rivers", href: "/rivers", icon: Waves },
      { label: "Earthquakes", href: "/earthquakes", icon: Activity },
      { label: "Forest Fires", href: "/fires", icon: Flame },
      { label: "Infrastructure", href: "/infrastructure", icon: Building2 },
      { label: "Shelter Capacity", href: "/shelters", icon: Home },
      { label: "Crowd Reports", href: "/crowd-reports", icon: Users },
      { label: "Resource Deployment", href: "/resources", icon: Truck },
      { label: "Rescue Team Dispatch", href: "/rescue-dispatch", icon: LifeBuoy },
    ],
  },
  {
    section: "ANALYTICS & SIMULATOR",
    items: [
      { label: "Analytics", href: "/analytics", icon: BarChart3 },
      { label: "Simulator", href: "/simulator", icon: SlidersHorizontal },
    ],
  },
  {
    section: "ADMIN & OPERATIONS",
    items: [
      { label: "Authorities", href: "/authorities", icon: Shield },
      { label: "Settings", href: "/settings", icon: Settings },
      { label: "Profile", href: "/profile", icon: User },
    ],
  },
];

// ─── NavItem Component ────────────────────────────────────────────────────────

interface NavItemProps {
  href: string;
  icon: React.ElementType;
  label: string;
  badge?: number;
  collapsed: boolean;
}

function SidebarNavItem({ href, icon: Icon, label, badge, collapsed }: NavItemProps) {
  const location = useLocation();
  const isActive = location.pathname === href || (href !== "/dashboard" && href !== "/" && location.pathname.startsWith(href));

  const content = (
    <NavLink
      to={href}
      aria-label={label}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "rakshak-nav-item group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs sm:text-[13px] font-bold select-none text-black",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black",
        isActive && "is-active font-black shadow-inner",
        collapsed && "justify-center px-2",
      )}
    >
      {/* Active Indicator */}
      {isActive && (
        <span
          className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-[#BA7B3C] shadow-[0_0_8px_#BA7B3C]"
          aria-hidden="true"
        />
      )}

      <Icon
        className={cn(
          "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 text-black",
          isActive ? "scale-110" : "text-black/80 group-hover:text-black",
        )}
        aria-hidden="true"
      />

      {!collapsed && (
        <span className={cn("flex-1 truncate", isActive ? "text-black font-black" : "text-black/90 group-hover:text-black")}>
          {label}
        </span>
      )}

      {!collapsed && badge !== undefined && badge > 0 && (
        <span
          className="flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white shadow-sm"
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
        <TooltipContent side="right" className="flex items-center gap-2 bg-[#F5D8B4] border border-black/25 text-black font-bold shadow-xl">
          {label}
          {badge !== undefined && badge > 0 && (
            <span className="rounded-full bg-red-600 px-1.5 text-[10px] font-black text-white">
              {badge}
            </span>
          )}
        </TooltipContent>
      </Tooltip>
    );
  }

  return content;
}

function SectionLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) {
    return <div className="my-1.5 mx-auto h-px w-6 bg-black/15" aria-hidden="true" />;
  }
  return (
    <p className="px-2.5 pb-1 pt-2.5 text-[9px] font-black uppercase tracking-widest text-black/75 select-none">
      {label}
    </p>
  );
}

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUiStore();

  return (
    <TooltipProvider>
      <aside
        className={cn(
          "rakshak-metallic-sidebar flex h-screen flex-col z-20 select-none",
          "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          sidebarCollapsed ? "w-[60px]" : "w-[230px]",
        )}
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
        aria-label="Primary navigation"
      >
        {/* Logo Branding */}
        <div className={cn("flex h-14 items-center border-b border-black/15 px-3.5", sidebarCollapsed && "justify-center")}>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-md shadow-black/20 border border-black/30"
              aria-hidden="true"
            >
              <Zap className="h-4 w-4 text-[#E8C89A]" />
            </div>
            {!sidebarCollapsed && (
              <div className="leading-tight">
                <p className="text-[13px] font-black tracking-wider text-black">
                  <span>RAKSHAK-</span>
                  <span className="text-black font-black">X</span>
                </p>
                <p className="text-[9px] font-black uppercase tracking-widest text-black/75">
                  Disaster Grid
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <ScrollArea className="flex-1 py-2">
          <nav aria-label="Main navigation" className="px-2 space-y-0.5">
            {NAV.map((group) => (
              <div key={group.section} className={cn(group.section === "COMMAND & INTELLIGENCE" && "rounded-2xl p-1 bg-black/5 border border-black/10 mb-2")}>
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

        {/* Collapse toggle (Bottom Dock) */}
        <div className="border-t border-black/15 p-2">
          <button
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse Dock"}
            aria-expanded={!sidebarCollapsed}
            className={cn(
              "rakshak-nav-item flex w-full items-center justify-center gap-2 rounded-xl p-2",
              "text-xs font-black transition-all duration-200 cursor-pointer text-black",
              "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black",
            )}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4 text-black" aria-hidden="true" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 text-black" aria-hidden="true" />
                <span className="text-black font-black">Collapse Dock</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </TooltipProvider>
  );
}

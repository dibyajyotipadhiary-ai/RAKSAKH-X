import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Radio,
  Waves,
  Activity,
  Flame,
  CloudRain,
  AlertTriangle,
  Clock,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  X,
  AlertCircle,
} from "lucide-react";
import { useNotificationStore, type DisasterNotification } from "@/stores/notificationStore";
import "./notification-panel.css";

function formatRelativeTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Recently";
    const now = new Date();
    const diffSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSeconds < 60) return "Just now";
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes} min ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  } catch {
    return "Recently";
  }
}

function renderDisasterIcon(type: string, severity: string) {
  const t = (type || "").toLowerCase();
  const isCritical = severity === "critical";

  if (t.includes("flood") || t.includes("river")) {
    return <Waves className={`h-4 w-4 ${isCritical ? "text-red-600" : "text-[#85431E]"}`} />;
  }
  if (t.includes("earthquake") || t.includes("seismic")) {
    return <Activity className={`h-4 w-4 ${isCritical ? "text-red-600" : "text-[#85431E]"}`} />;
  }
  if (t.includes("fire")) {
    return <Flame className={`h-4 w-4 ${isCritical ? "text-red-600" : "text-amber-700"}`} />;
  }
  if (t.includes("weather") || t.includes("rain") || t.includes("wind")) {
    return <CloudRain className={`h-4 w-4 ${isCritical ? "text-red-600" : "text-sky-800"}`} />;
  }
  return <AlertTriangle className={`h-4 w-4 ${isCritical ? "text-red-600" : "text-[#85431E]"}`} />;
}

function getSeverityBadge(severity: string) {
  switch (severity) {
    case "critical":
      return {
        label: "🔴 CRITICAL",
        classes: "bg-red-600 text-white border-red-700 font-black",
      };
    case "high":
      return {
        label: "🟠 HIGH",
        classes: "bg-[#C2410C] text-white border-orange-700 font-black",
      };
    case "medium":
      return {
        label: "🟡 MODERATE",
        classes: "bg-[#B45309] text-white border-amber-800 font-bold",
      };
    default:
      return {
        label: "🔵 INFO",
        classes: "bg-[#0369A1] text-white border-sky-800 font-bold",
      };
  }
}

export function NotificationDropdown({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const {
    notifications,
    isLoading,
    isFeedUnavailable,
    lastSyncedAt,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotificationStore();

  // Initial fetch and 30s background polling
  React.useEffect(() => {
    fetchNotifications();
    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Click outside to close
  React.useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleItemClick = (notif: DisasterNotification) => {
    markAsRead(notif.id);
    onClose();
    if (notif.targetRoute) {
      navigate(notif.targetRoute);
    }
  };

  return (
    <div
      ref={dropdownRef}
      className="notification-dropdown-panel flex flex-col shadow-2xl text-black"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      role="dialog"
      aria-label="Disaster Notifications"
    >
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between border-b border-black/20 px-4 py-3 bg-black/10 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-[#E8C89A] border border-black/30 shadow-xs">
            <Radio className="h-3.5 w-3.5 text-red-500 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-black tracking-tight text-black uppercase">
              DISASTER ALERTS
            </h3>
            <p className="text-[10px] font-bold text-black/75">
              Authoritative Live Feed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="inline-flex items-center gap-1 rounded-lg border border-black/25 bg-black/10 px-2 py-0.5 text-[10px] font-black text-black hover:bg-black hover:text-[#E8C89A] transition-all cursor-pointer"
              title="Mark all notifications as read"
            >
              <CheckCheck className="h-3 w-3" />
              <span>Mark all read</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-black hover:bg-black/15 transition-colors cursor-pointer"
            aria-label="Close notification panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Feed Status Indicator if degraded */}
      {isFeedUnavailable && (
        <div className="flex items-center gap-1.5 bg-amber-500/20 border-b border-amber-600/30 px-3 py-1.5 text-[11px] font-black text-amber-950">
          <AlertCircle className="h-3.5 w-3.5 text-amber-800 shrink-0" />
          <span>Live feed syncing • Preserving last validated telemetry</span>
        </div>
      )}

      {/* Notifications List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2 max-h-96">
        {notifications.length === 0 ? (
          <div className="py-10 text-center space-y-2 px-4">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600/20 border border-emerald-600/40 text-emerald-800">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <p className="text-xs font-black text-black">No Active Disaster Alerts</p>
            <p className="text-[11px] font-bold text-black/75">
              National disaster grids report normal baseline conditions.
            </p>
          </div>
        ) : (
          notifications.map((notif) => {
            const badgeInfo = getSeverityBadge(notif.severity);
            const timeAgo = formatRelativeTime(notif.updatedAt || notif.issuedAt);

            return (
              <div
                key={notif.id}
                onClick={() => handleItemClick(notif)}
                className={`notification-item-card rounded-2xl p-3 cursor-pointer relative ${
                  !notif.isRead ? "unread" : ""
                }`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    handleItemClick(notif);
                  }
                }}
              >
                {/* Top Row: Type, Authority & Severity Badge */}
                <div className="flex items-center justify-between gap-2 border-b border-black/15 pb-1.5">
                  <div className="flex items-center gap-1.5">
                    {renderDisasterIcon(notif.disasterType, notif.severity)}
                    <span className="text-[10px] font-mono font-black uppercase tracking-wider text-black">
                      {notif.source}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-block px-1.5 py-0.2 text-[9px] rounded border shadow-2xs ${badgeInfo.classes}`}
                    >
                      {badgeInfo.label}
                    </span>
                  </div>
                </div>

                {/* Title & Location */}
                <div className="mt-1.5">
                  <h4 className="text-xs font-black text-black leading-tight line-clamp-2">
                    {notif.title}
                  </h4>

                  <p className="text-[10px] font-bold text-black/80 mt-0.5 flex items-center gap-1 truncate">
                    <span>📍 {notif.district ? `${notif.district}, ` : ""}{notif.state}</span>
                  </p>
                </div>

                {/* Summary */}
                {notif.summary && (
                  <p className="mt-1 text-[11px] text-black/90 line-clamp-2 leading-relaxed font-medium">
                    {notif.summary}
                  </p>
                )}

                {/* Footer: Timestamp & Action prompt */}
                <div className="mt-2 pt-1.5 border-t border-black/15 flex items-center justify-between text-[10px] font-bold text-black/80">
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="h-3 w-3 text-black" />
                    {timeAgo}
                  </span>

                  <span className="inline-flex items-center gap-1 text-black font-black group-hover:text-black">
                    <span>View Module</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Dropdown Footer */}
      <div className="border-t border-[#85431E]/30 bg-black/10 px-3 py-2 flex items-center justify-between text-[10px] font-bold text-[#34150F]">
        <button
          type="button"
          onClick={() => {
            fetchNotifications();
          }}
          className="flex items-center gap-1 hover:text-black transition-colors cursor-pointer"
        >
          <RefreshCw className={`h-3 w-3 ${isLoading ? "animate-spin text-[#FF9933]" : ""}`} />
          <span>Refresh</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            navigate("/alerts");
          }}
          className="font-black text-[#111111] hover:underline cursor-pointer"
        >
          View All Alerts Directory →
        </button>
      </div>
    </div>
  );
}

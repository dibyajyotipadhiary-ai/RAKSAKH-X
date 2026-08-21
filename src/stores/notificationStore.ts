import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { alertService } from "@/services/alertService";
import { notificationService } from "@/services/notificationService";
import type { DetailedAlert } from "@/features/alerts/types";

export interface DisasterNotification {
  id: string;
  title: string;
  disasterType: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  state: string;
  district?: string;
  source: string;
  issuedAt: string;
  updatedAt: string;
  summary: string;
  primaryAction?: string;
  isRead: boolean;
  targetRoute: string;
  rawAlertId?: string;
}

interface NotificationState {
  notifications: DisasterNotification[];
  isLoading: boolean;
  isFeedUnavailable: boolean;
  lastSyncedAt: string | null;
  readNotificationIds: string[];
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  getUnreadCount: () => number;
}

function resolveTargetRoute(hazardType: string, title: string): string {
  const type = (hazardType || "").toLowerCase();
  const text = (title || "").toLowerCase();

  if (type.includes("flood") || type.includes("river") || text.includes("water level") || text.includes("barrage")) {
    return "/rivers";
  }
  if (type.includes("earthquake") || type.includes("seismic") || text.includes("tremor") || text.includes("magnitude")) {
    return "/earthquakes";
  }
  if (type.includes("fire") || text.includes("forest fire") || text.includes("wildfire")) {
    return "/fires";
  }
  if (type.includes("weather") || type.includes("rain") || type.includes("wind") || type.includes("temp")) {
    return "/weather";
  }
  if (type.includes("cyclone") || type.includes("lightning") || type.includes("landslide") || type.includes("tsunami")) {
    return "/hazards";
  }
  return "/alerts";
}

function normalizeDisasterAlert(alert: DetailedAlert, readSet: Set<string>): DisasterNotification {
  const id = alert.id || `alert-${alert.title}-${alert.issuedAt}`;
  const severityNorm = (alert.severity || "medium").toLowerCase() as
    | "critical"
    | "high"
    | "medium"
    | "low"
    | "info";

  return {
    id,
    title: alert.title || "Authoritative Disaster Alert",
    disasterType: alert.hazardType || "Incident",
    severity: severityNorm,
    state: alert.state || "National",
    district: alert.district || undefined,
    source: alert.source || alert.issuedBy || "NDMA / IMD",
    issuedAt: alert.issuedAt || new Date().toISOString(),
    updatedAt: alert.updatedAt || alert.issuedAt || new Date().toISOString(),
    summary: alert.summary || "Real-time authoritative disaster notification issued by state / national response agencies.",
    primaryAction: alert.primaryRecommendedAction,
    isRead: readSet.has(id),
    targetRoute: resolveTargetRoute(alert.hazardType, alert.title),
    rawAlertId: alert.id,
  };
}

export const useNotificationStore = create<NotificationState>()(
  devtools(
    persist(
      (set, get) => ({
        notifications: [],
        isLoading: false,
        isFeedUnavailable: false,
        lastSyncedAt: null,
        readNotificationIds: [],

        fetchNotifications: async () => {
          set({ isLoading: true });
          try {
            // 1. Fetch live alerts directly from the backend / database
            const liveAlerts = await alertService.getAlerts();
            const readSet = new Set(get().readNotificationIds);

            if (Array.isArray(liveAlerts) && liveAlerts.length > 0) {
              // Deduplicate alerts using unique ID
              const seenIds = new Set<string>();
              const normalized: DisasterNotification[] = [];

              for (const alert of liveAlerts) {
                if (!alert) continue;
                const notif = normalizeDisasterAlert(alert, readSet);
                if (!seenIds.has(notif.id)) {
                  seenIds.add(notif.id);
                  normalized.push(notif);
                }
              }

              // Sort by updated/issued timestamp descending
              normalized.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

              set({
                notifications: normalized,
                isLoading: false,
                isFeedUnavailable: false,
                lastSyncedAt: new Date().toISOString(),
              });
              return;
            }

            // 2. Also query /notifications endpoint if available
            const backendNotifs = await notificationService.getNotifications();
            if (Array.isArray(backendNotifs) && backendNotifs.length > 0) {
              const normalized: DisasterNotification[] = backendNotifs.map((bn) => ({
                id: bn.id,
                title: bn.title,
                disasterType: bn.type || "alert",
                severity: (bn.type === "critical" ? "critical" : bn.type === "warning" ? "high" : "medium") as any,
                state: "National Grid",
                source: "National Operations",
                issuedAt: bn.created_at,
                updatedAt: bn.created_at,
                summary: bn.message || bn.title,
                isRead: bn.is_read || readSet.has(bn.id),
                targetRoute: "/alerts",
              }));

              set({
                notifications: normalized,
                isLoading: false,
                isFeedUnavailable: false,
                lastSyncedAt: new Date().toISOString(),
              });
              return;
            }

            // No active alerts received, feed is healthy but empty
            set({
              notifications: [],
              isLoading: false,
              isFeedUnavailable: false,
              lastSyncedAt: new Date().toISOString(),
            });
          } catch (error) {
            console.warn("Notification pipeline fetch warning:", error);
            // Preserve last valid notifications if any, flag feed as temporarily unavailable
            set({
              isLoading: false,
              isFeedUnavailable: true,
            });
          }
        },

        markAsRead: (id: string) => {
          const currentRead = get().readNotificationIds;
          if (!currentRead.includes(id)) {
            const updatedRead = [...currentRead, id];
            const updatedNotifications = get().notifications.map((n) =>
              n.id === id ? { ...n, isRead: true } : n
            );
            set({
              readNotificationIds: updatedRead,
              notifications: updatedNotifications,
            });

            // Fire-and-forget markAsRead call to backend if relevant
            notificationService.markAsRead(id).catch(() => {});
          }
        },

        markAllAsRead: () => {
          const allIds = get().notifications.map((n) => n.id);
          const mergedRead = Array.from(new Set([...get().readNotificationIds, ...allIds]));
          const updatedNotifications = get().notifications.map((n) => ({ ...n, isRead: true }));

          set({
            readNotificationIds: mergedRead,
            notifications: updatedNotifications,
          });

          // Fire-and-forget markAllAsRead call to backend
          notificationService.markAllAsRead().catch(() => {});
        },

        getUnreadCount: () => {
          const notifs = get().notifications;
          return notifs.filter((n) => !n.isRead).length;
        },
      }),
      {
        name: "rakshak-notifications-storage",
        partialize: (state) => ({
          readNotificationIds: state.readNotificationIds,
          lastSyncedAt: state.lastSyncedAt,
        }),
      }
    ),
    { name: "NotificationStore" }
  )
);

// Auto-bind real-time Socket.IO alerts to notification store
import { socketService } from "@/services/socketService";

socketService.on("alerts:new", (rawAlert: any) => {
  if (!rawAlert) return;
  const store = useNotificationStore.getState();
  const readSet = new Set(store.readNotificationIds);
  const normalized = normalizeDisasterAlert(rawAlert as DetailedAlert, readSet);
  if (!store.notifications.some((n) => n.id === normalized.id)) {
    useNotificationStore.setState({
      notifications: [normalized, ...store.notifications],
      lastSyncedAt: new Date().toISOString(),
      isFeedUnavailable: false,
    });
  }
});

socketService.on("notifications:new", (rawNotif: any) => {
  if (!rawNotif) return;
  const store = useNotificationStore.getState();
  const readSet = new Set(store.readNotificationIds);
  const normalized = normalizeDisasterAlert(rawNotif as DetailedAlert, readSet);
  if (!store.notifications.some((n) => n.id === normalized.id)) {
    useNotificationStore.setState({
      notifications: [normalized, ...store.notifications],
      lastSyncedAt: new Date().toISOString(),
      isFeedUnavailable: false,
    });
  }
});

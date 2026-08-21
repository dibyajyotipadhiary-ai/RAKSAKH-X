import { apiClient } from "./apiClient";

export interface NotificationData {
  id: string;
  user_id: string;
  alert_id?: string;
  title: string;
  message?: string;
  type?: "alert" | "info" | "warning" | "critical" | "system_warning";
  is_read: boolean;
  created_at: string;
}

export interface NotificationApiResponse {
  success: boolean;
  data: NotificationData[];
  message?: string;
}

export const notificationService = {
  async getNotifications(params?: {
    user_id?: string;
    is_read?: boolean;
    type?: string;
    page?: number;
    page_size?: number;
  }): Promise<NotificationData[]> {
    try {
      const response = await apiClient.get<NotificationApiResponse>("/notifications", { params });
      if (response.data && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.warn("Failed to fetch notifications from FastAPI backend:", error);
      return [];
    }
  },

  async getUnreadCount(userId?: string): Promise<number> {
    try {
      const response = await apiClient.get<{ success: boolean; data: { unread_count: number } }>("/notifications/unread-count", {
        params: { user_id: userId },
      });
      if (response.data && response.data.data) {
        return response.data.data.unread_count || 0;
      }
      return 0;
    } catch (error) {
      console.warn("Failed to fetch unread notifications count:", error);
      return 0;
    }
  },

  async markAsRead(notificationId: string): Promise<boolean> {
    try {
      await apiClient.patch(`/notifications/${notificationId}`, { is_read: true });
      return true;
    } catch (error) {
      console.warn(`Failed to mark notification '${notificationId}' as read:`, error);
      return false;
    }
  },

  async markAllAsRead(userId?: string): Promise<boolean> {
    try {
      await apiClient.post("/notifications/mark-all-read", {}, { params: { user_id: userId } });
      return true;
    } catch (error) {
      console.warn("Failed to mark all notifications as read:", error);
      return false;
    }
  },
};

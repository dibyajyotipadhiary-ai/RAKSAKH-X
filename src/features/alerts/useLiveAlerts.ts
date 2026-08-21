import * as React from "react";
import { alertService, mapBackendAlertToFrontend, type BackendAlertDto, type IngestionStatusData } from "@/services/alertService";
import { toast } from "@/stores/toastStore";
import type { DetailedAlert } from "@/features/alerts/types";

export type LiveConnectionStatus = "CONNECTED" | "CONNECTING" | "DISCONNECTED" | "ERROR";

interface LiveAlertEventPayload {
  event: "alert.created" | "alert.updated" | "connection.ready" | "pong";
  alert?: BackendAlertDto;
  timestamp?: string;
  active_clients?: number;
}

export function useLiveAlerts() {
  const [alerts, setAlerts] = React.useState<DetailedAlert[]>([]);
  const [connectionStatus, setConnectionStatus] = React.useState<LiveConnectionStatus>("CONNECTING");
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [ingestionInfo, setIngestionInfo] = React.useState<IngestionStatusData | null>(null);

  const socketRef = React.useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptsRef = React.useRef(0);
  const isMountedRef = React.useRef(true);
  const isInitialLoadDoneRef = React.useRef(false);

  // REST Synchronization / Reconciliation
  const fetchAlerts = React.useCallback(async (background = false) => {
    if (background) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const [data, statusData] = await Promise.all([
        alertService.getAlerts(),
        alertService.getIngestionStatus().catch(() => null),
      ]);

      if (isMountedRef.current) {
        setAlerts(data);
        if (statusData) {
          setIngestionInfo(statusData);
        }
        isInitialLoadDoneRef.current = true;
      }
    } catch (err: unknown) {
      console.error("Failed to fetch alerts from backend:", err);
      const msg = err instanceof Error ? err.message : "Failed to connect to Alerts service.";
      if (isMountedRef.current) {
        setError(msg);
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  // WebSocket Live Connection Setup
  const connectWebSocket = React.useCallback(() => {
    if (!isMountedRef.current) return;

    // Clean up existing socket if any
    if (socketRef.current) {
      socketRef.current.onclose = null;
      socketRef.current.onerror = null;
      socketRef.current.onmessage = null;
      socketRef.current.close();
      socketRef.current = null;
    }

    setConnectionStatus("CONNECTING");

    // Determine WebSocket URL from current host / API config
    const isHttps = window.location.protocol === "https:";
    const wsProtocol = isHttps ? "wss:" : "ws:";
    // Default to port 8000 for local development if running on Vite dev server (5173/3000)
    const backendHost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
      ? "127.0.0.1:8000"
      : window.location.host;
    const wsUrl = `${wsProtocol}//${backendHost}/api/v1/alerts/ws`;

    try {
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        if (!isMountedRef.current) return;
        setConnectionStatus("CONNECTED");
        reconnectAttemptsRef.current = 0;

        // Perform REST reconciliation on reconnect to catch any alerts missed during offline state
        if (isInitialLoadDoneRef.current) {
          fetchAlerts(true);
        }
      };

      ws.onmessage = (event) => {
        if (!isMountedRef.current) return;
        try {
          const payload: LiveAlertEventPayload = JSON.parse(event.data);

          if (payload.event === "alert.created" && payload.alert) {
            const newAlert = mapBackendAlertToFrontend(payload.alert);

            setAlerts((prev) => {
              // Deduplicate: check if alert ID is already in local state
              const exists = prev.some((a) => a.id === newAlert.id);
              if (exists) {
                return prev.map((a) => (a.id === newAlert.id ? newAlert : a));
              }
              return [newAlert, ...prev];
            });

            // Display subtle toast notification for genuinely newly arrived alert
            if (isInitialLoadDoneRef.current) {
              toast.info(`Live Bulletin Ingested: ${newAlert.title}`, {
                description: `${newAlert.severity.toUpperCase()} • ${newAlert.state} (${newAlert.district})`,
              });
            }
          } else if (payload.event === "alert.updated" && payload.alert) {
            const updatedAlert = mapBackendAlertToFrontend(payload.alert);

            setAlerts((prev) => {
              const exists = prev.some((a) => a.id === updatedAlert.id);
              if (!exists) {
                return [updatedAlert, ...prev];
              }
              return prev.map((a) => (a.id === updatedAlert.id ? updatedAlert : a));
            });
          }
        } catch (err) {
          console.debug("Failed parsing WebSocket message:", err);
        }
      };

      ws.onerror = () => {
        if (!isMountedRef.current) return;
        setConnectionStatus("ERROR");
      };

      ws.onclose = () => {
        if (!isMountedRef.current) return;
        setConnectionStatus("DISCONNECTED");
        socketRef.current = null;

        // Controlled exponential backoff reconnection (1s, 2s, 4s, up to 10s max)
        const delay = Math.min(10000, 1000 * Math.pow(2, reconnectAttemptsRef.current));
        reconnectAttemptsRef.current += 1;

        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
        }
        reconnectTimeoutRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            connectWebSocket();
          }
        }, delay);
      };
    } catch (err) {
      console.warn("WebSocket initialization failure:", err);
      setConnectionStatus("ERROR");
    }
  }, [fetchAlerts]);

  // Initial Mount Lifecycle
  React.useEffect(() => {
    isMountedRef.current = true;
    fetchAlerts();
    connectWebSocket();

    return () => {
      isMountedRef.current = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (socketRef.current) {
        socketRef.current.onclose = null;
        socketRef.current.onerror = null;
        socketRef.current.onmessage = null;
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [fetchAlerts, connectWebSocket]);

  return {
    alerts,
    setAlerts,
    connectionStatus,
    isLoading,
    isRefreshing,
    error,
    ingestionInfo,
    refresh: () => fetchAlerts(true),
  };
}

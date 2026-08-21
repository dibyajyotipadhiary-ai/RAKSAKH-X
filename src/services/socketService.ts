/**
 * socketService.ts — Production Real-Time Bidirectional Socket.IO Client for RAKSHAK-X.
 * Handles live disaster alert broadcasts, weather updates, seismic solutions, river gauges,
 * automatic reconnect with exponential backoff, and state store dispatching.
 */
import { io, type Socket } from "socket.io-client";

export type SocketConnectionState = "DISCONNECTED" | "CONNECTING" | "CONNECTED" | "RECONNECTING" | "ERROR";

export interface TelemetryHealthEvent {
  status: string;
  is_running: boolean;
  total_cycles: number;
  sources: Record<string, {
    source: string;
    status: string;
    last_run_at: string;
    events_fetched: number;
    events_inserted: number;
    duration_ms: number;
    last_error?: string | null;
  }>;
}

export type SocketEventCallback<T = any> = (data: T) => void;

class SocketService {
  private socket: Socket | null = null;
  private state: SocketConnectionState = "DISCONNECTED";
  private listeners: Map<string, Set<SocketEventCallback>> = new Map();
  private stateListeners: Set<(state: SocketConnectionState) => void> = new Set();
  private processedEventIds: Set<string> = new Set();
  private reconnectAttempts = 0;
  private maxProcessedEvents = 2000;

  constructor() {
    this.init();
  }

  /**
   * Initialize Socket.IO connection to backend API server
   */
  public init(): void {
    if (this.socket) return;

    // Connect via Vite proxy on dev or direct origin in prod
    const serverUrl =
      import.meta.env.VITE_SOCKET_URL ||
      (typeof window !== "undefined"
        ? window.location.origin
        : "http://127.0.0.1:8000");

    this.setState("CONNECTING");

    try {
      this.socket = io(serverUrl, {
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 10000,
        randomizationFactor: 0.3,
        timeout: 20000,
        autoConnect: true,
      });

      this.setupSocketEvents();
    } catch (err) {
      console.warn("Socket.IO client initialization warning:", err);
      this.setState("ERROR");
    }
  }

  private setupSocketEvents(): void {
    if (!this.socket) return;

    this.socket.on("connect", () => {
      this.reconnectAttempts = 0;
      this.setState("CONNECTED");
      console.log("⚡ RAKSHAK-X Socket.IO Real-Time Stream Connected (ID:", this.socket?.id, ")");
    });

    this.socket.on("disconnect", (reason) => {
      this.setState("DISCONNECTED");
      console.log("⚠️ RAKSHAK-X Socket.IO Stream Disconnected:", reason);
    });

    this.socket.on("connect_error", (error) => {
      this.reconnectAttempts++;
      this.setState(this.reconnectAttempts > 3 ? "RECONNECTING" : "ERROR");
      console.warn("Socket connection attempt warning:", error.message);
    });

    this.socket.on("connection:status", (data) => {
      this.emitLocal("connection:status", data);
    });

    // ── Incoming Live Telemetry Broadcasts ──
    const telemetryEvents = [
      "alerts:new",
      "alerts:update",
      "weather:update",
      "river:update",
      "seismic:update",
      "fire:update",
      "map:markers:update",
      "notifications:new",
      "system:health:update",
    ];

    telemetryEvents.forEach((eventName) => {
      this.socket?.on(eventName, (payload: any) => {
        // Prevent duplicate processing if event ID exists
        if (payload?.id && typeof payload.id === "string") {
          const dedupeKey = `${eventName}:${payload.id}:${payload.updated_at || payload.issued_at || ""}`;
          if (this.processedEventIds.has(dedupeKey)) {
            return;
          }
          this.processedEventIds.add(dedupeKey);
          if (this.processedEventIds.size > this.maxProcessedEvents) {
            const firstItem = this.processedEventIds.values().next().value;
            if (firstItem) this.processedEventIds.delete(firstItem);
          }
        }

        this.emitLocal(eventName, payload);
      });
    });
  }

  private setState(newState: SocketConnectionState): void {
    if (this.state === newState) return;
    this.state = newState;
    this.stateListeners.forEach((cb) => {
      try {
        cb(this.state);
      } catch (e) {
        console.error("Error in socket state listener:", e);
      }
    });
  }

  public getState(): SocketConnectionState {
    return this.state;
  }

  public isConnected(): boolean {
    return this.state === "CONNECTED";
  }

  /**
   * Subscribe to connection lifecycle state changes
   */
  public onStateChange(callback: (state: SocketConnectionState) => void): () => void {
    this.stateListeners.add(callback);
    callback(this.state);
    return () => {
      this.stateListeners.delete(callback);
    };
  }

  /**
   * Subscribe to specific real-time telemetry events
   */
  public on<T = any>(event: string, callback: SocketEventCallback<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    return () => {
      this.off(event, callback);
    };
  }

  public off(event: string, callback: SocketEventCallback): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
      if (eventListeners.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  private emitLocal(event: string, data: any): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach((cb) => {
        try {
          cb(data);
        } catch (err) {
          console.error(`Error in event listener for ${event}:`, err);
        }
      });
    }
  }

  /**
   * Manually trigger a reconnect
   */
  public reconnect(): void {
    if (this.socket) {
      this.socket.connect();
    } else {
      this.init();
    }
  }

  /**
   * Disconnect socket cleanly on teardown
   */
  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.setState("DISCONNECTED");
    }
  }
}

export const socketService = new SocketService();

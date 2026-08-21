"""
app/core/socket_manager.py — Real-time bidirectional Socket.IO manager for RAKSHAK-X.
Handles connection lifecycles, heartbeats, and room/broadcast telemetry pipelines.
"""
from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional
import socketio

logger = logging.getLogger("rakshak.socket_io")

# Create Async Server with ASGI support and CORS
sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins="*",
    logger=False,
    engineio_logger=False,
    ping_timeout=60,
    ping_interval=25,
)

# Active connections tracking
_connected_clients: set[str] = set()


@sio.event
async def connect(sid: str, environ: dict, auth: Optional[dict] = None) -> bool:
    """Handle incoming client connection."""
    _connected_clients.add(sid)
    logger.info("Socket.IO client connected: %s (Total active: %d)", sid, len(_connected_clients))
    
    # Send immediate connection handshake confirmation with server timestamp
    import time
    await sio.emit(
        "connection:status",
        {
            "status": "CONNECTED",
            "sid": sid,
            "serverTime": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "message": "Connected to RAKSHAK-X Real-Time Disaster Intelligence Stream",
        },
        to=sid,
    )
    return True


@sio.event
async def disconnect(sid: str) -> None:
    """Handle client disconnection."""
    _connected_clients.discard(sid)
    logger.info("Socket.IO client disconnected: %s (Total active: %d)", sid, len(_connected_clients))


@sio.event
async def ping(sid: str, data: Any = None) -> None:
    """Handle explicit client heartbeat ping."""
    import time
    await sio.emit("pong", {"timestamp": time.time()}, to=sid)


# ── Broadcasting Helper Functions ─────────────────────────────────────────────

async def broadcast_event(event_name: str, payload: Any) -> None:
    """Broadcast an event to all connected clients safely."""
    try:
        if _connected_clients:
            await sio.emit(event_name, payload)
            logger.debug("Broadcast %s to %d clients", event_name, len(_connected_clients))
    except Exception as e:
        logger.warning("Error broadcasting %s: %s", event_name, e)


async def broadcast_alert(alert_data: Dict[str, Any]) -> None:
    """Broadcast a new or updated disaster alert."""
    await broadcast_event("alerts:new", alert_data)
    await broadcast_event("alerts:update", alert_data)


async def broadcast_weather(weather_data: Any) -> None:
    """Broadcast real-time IMD weather station telemetry."""
    await broadcast_event("weather:update", weather_data)


async def broadcast_river(river_data: Any) -> None:
    """Broadcast real-time CWC river gauge observations."""
    await broadcast_event("river:update", river_data)


async def broadcast_seismic(seismic_data: Any) -> None:
    """Broadcast real-time NCS/USGS earthquake solution."""
    await broadcast_event("seismic:update", seismic_data)


async def broadcast_fire(fire_data: Any) -> None:
    """Broadcast real-time NASA FIRMS thermal anomaly detection."""
    await broadcast_event("fire:update", fire_data)


async def broadcast_map_markers(markers_data: List[Dict[str, Any]]) -> None:
    """Broadcast updated geographic live-map markers."""
    await broadcast_event("map:markers:update", markers_data)


async def broadcast_notification(notification_data: Dict[str, Any]) -> None:
    """Broadcast an emergency bulletin or alert notification."""
    await broadcast_event("notifications:new", notification_data)


async def broadcast_health(health_status: Dict[str, Any]) -> None:
    """Broadcast authoritative data source health metrics."""
    await broadcast_event("system:health:update", health_status)


def get_connected_clients_count() -> int:
    """Return count of currently connected Socket.IO clients."""
    return len(_connected_clients)

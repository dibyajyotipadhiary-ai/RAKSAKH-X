"""
app/core/events.py — Real-time event broadcasting subsystem for Alerts.
Manages active WebSocket connections and delivers live alert events to connected frontends.
"""
from __future__ import annotations

import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Set

from fastapi import WebSocket

logger = logging.getLogger(__name__)


class AlertEventManager:
    """
    Thread-safe connection manager for broadcasting live alert events to dashboard clients.
    """

    def __init__(self) -> None:
        self._active_connections: Set[WebSocket] = set()
        self._lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket) -> None:
        """Register a new active WebSocket connection."""
        await websocket.accept()
        async with self._lock:
            self._active_connections.add(websocket)
        logger.info(
            "WebSocket client connected. Total active live clients: %d",
            len(self._active_connections),
        )
        # Send initial connection handshake confirmation
        try:
            await websocket.send_json(
                {
                    "event": "connection.ready",
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                    "active_clients": len(self._active_connections),
                }
            )
        except Exception:
            pass

    async def disconnect(self, websocket: WebSocket) -> None:
        """Unregister a disconnected WebSocket client."""
        async with self._lock:
            self._active_connections.discard(websocket)
        logger.info(
            "WebSocket client disconnected. Total active live clients: %d",
            len(self._active_connections),
        )

    async def broadcast_alert_event(self, event_type: str, alert_data: Dict[str, Any]) -> None:
        """
        Broadcasts a structured alert event (e.g. 'alert.created', 'alert.updated')
        to all currently connected clients.
        Dead connections are safely collected and pruned.
        """
        async with self._lock:
            connections = list(self._active_connections)

        if not connections:
            return

        payload = {
            "event": event_type,
            "alert": alert_data,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

        dead_connections: List[WebSocket] = []

        for ws in connections:
            try:
                await ws.send_json(payload)
            except Exception as exc:
                logger.debug("Failed sending live event to client: %s", exc)
                dead_connections.append(ws)

        if dead_connections:
            async with self._lock:
                for ws in dead_connections:
                    self._active_connections.discard(ws)

    def get_active_count(self) -> int:
        """Returns the number of active connected clients."""
        return len(self._active_connections)


alert_event_manager = AlertEventManager()

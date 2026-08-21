"""
app/ingestion/scheduler.py — Non-blocking background scheduler for incident ingestion.
"""
from __future__ import annotations

import asyncio
import logging
from typing import Optional

from app.core.config import settings
from app.core.database import get_db_context
from app.ingestion.runner import ingestion_runner
from app.ingestion.status import ingestion_status

logger = logging.getLogger(__name__)


class IngestionScheduler:
    """
    Background worker that runs recurring ingestion cycles using asyncio.
    """

    def __init__(self) -> None:
        self._task: Optional[asyncio.Task] = None
        self._stopping: bool = False

    def start(self) -> None:
        """Starts the background ingestion task if enabled."""
        if not settings.INCIDENT_INGEST_ENABLED:
            logger.info("Incident ingestion is disabled in settings.")
            return

        if self._task is not None and not self._task.done():
            logger.warning("Ingestion scheduler is already running.")
            return

        self._stopping = False
        self._task = asyncio.create_task(self._run_loop(), name="incident-ingestion-worker")
        logger.info(
            "🚀 Incident Ingestion Scheduler started (Interval: %ds)",
            settings.INCIDENT_INGEST_INTERVAL_SECONDS,
        )

    async def stop(self) -> None:
        """Gracefully stops the background ingestion task."""
        self._stopping = True
        if self._task is not None:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
            self._task = None
            logger.info("🛑 Incident Ingestion Scheduler stopped.")

    async def _run_loop(self) -> None:
        """Continuous background execution loop."""
        interval = max(10, settings.INCIDENT_INGEST_INTERVAL_SECONDS)

        # 1. Run initial ingestion cycle slightly delayed after startup
        await asyncio.sleep(1.0)

        while not self._stopping:
            try:
                ingestion_status.record_cycle_start(interval)
                await ingestion_runner.run_cycle(get_db_context)
            except asyncio.CancelledError:
                break
            except Exception as exc:
                logger.error("Unhandled error in ingestion scheduler cycle: %s", exc)

            # Wait for next scheduled interval
            try:
                await asyncio.sleep(interval)
            except asyncio.CancelledError:
                break


# Global singleton scheduler
ingestion_scheduler = IngestionScheduler()

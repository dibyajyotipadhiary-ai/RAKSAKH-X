"""
app/ingestion/runner.py — Ingestion cycle orchestrator and adapter registry.
"""
from __future__ import annotations

import logging
import time
from datetime import datetime, timezone
from typing import Any, Callable, Dict, List, Optional, Tuple

from app.core.events import alert_event_manager
from app.ingestion.base import BaseSourceAdapter, IngestionResult
from app.ingestion.cwc import CWCSourceAdapter
from app.ingestion.deduplicator import ingest_incident
from app.ingestion.gdacs import GDACSSourceAdapter
from app.ingestion.imd import IMDSourceAdapter
from app.ingestion.nasa_eonet import NASAEONETSourceAdapter
from app.ingestion.ncs import NCSSourceAdapter
from app.ingestion.open_meteo import OpenMeteoSevereWeatherAdapter
from app.ingestion.sachet import NDMASachetSourceAdapter
from app.ingestion.status import ingestion_status
from app.ingestion.usgs import USGSSourceAdapter
from app.schemas.alert import AlertResponse

logger = logging.getLogger(__name__)


class IngestionRunner:
    """
    Manages registered external data adapters and executes synchronized ingestion cycles.
    """

    def __init__(self, adapters: Optional[List[BaseSourceAdapter]] = None) -> None:
        self.adapters: List[BaseSourceAdapter] = adapters or [
            NDMASachetSourceAdapter(),
            NCSSourceAdapter(),
            IMDSourceAdapter(),
            CWCSourceAdapter(),
            USGSSourceAdapter(),
            NASAEONETSourceAdapter(),
            GDACSSourceAdapter(),
            OpenMeteoSevereWeatherAdapter(),
        ]

    def register_adapter(self, adapter: BaseSourceAdapter) -> None:
        self.adapters.append(adapter)
        logger.info("Registered external incident adapter: %s", adapter.source_name)

    async def run_cycle(self, db_context_factory: Callable) -> List[IngestionResult]:
        """
        Executes one full ingestion cycle across all registered adapters.
        """
        results: List[IngestionResult] = []

        for adapter in self.adapters:
            start_time = time.perf_counter()
            source_name = adapter.source_name
            fetched_count = 0
            inserted_count = 0
            updated_count = 0
            skipped_count = 0
            error_count = 0
            last_err_msg = None

            try:
                # 1. Fetch raw incidents from external source
                raw_incidents = await adapter.fetch_incidents()
                fetched_count = len(raw_incidents)

                # 2. Persist with deduplication in database
                if raw_incidents:
                    broadcast_events: List[Tuple[str, Dict[str, Any]]] = []
                    async with db_context_factory() as session:
                        for raw in raw_incidents:
                            try:
                                status, alert_obj = await ingest_incident(session, raw)
                                if status == "inserted" and alert_obj:
                                    await session.flush()
                                    inserted_count += 1
                                    broadcast_events.append(("alert.created", AlertResponse.model_validate(alert_obj).model_dump(mode="json")))
                                elif status == "updated" and alert_obj:
                                    await session.flush()
                                    updated_count += 1
                                    broadcast_events.append(("alert.updated", AlertResponse.model_validate(alert_obj).model_dump(mode="json")))
                                elif status == "skipped":
                                    skipped_count += 1
                            except Exception as item_err:
                                error_count += 1
                                last_err_msg = str(item_err)
                                logger.warning(
                                    "Error ingesting item %s from %s: %s",
                                    raw.source_event_id,
                                    source_name,
                                    item_err,
                                )

                        await session.commit()

                    # 3. Broadcast real-time events to all active Socket.IO & WebSocket clients AFTER DB commit succeeds
                    for ev_type, ev_data in broadcast_events:
                        try:
                            await alert_event_manager.broadcast_alert_event(ev_type, ev_data)
                            from app.core.socket_manager import broadcast_alert
                            await broadcast_alert(ev_data)
                        except Exception as bc_err:
                            logger.debug("Live event broadcast failed: %s", bc_err)

                duration_ms = (time.perf_counter() - start_time) * 1000.0

                result = IngestionResult(
                    source=source_name,
                    success=True,
                    events_fetched=fetched_count,
                    events_inserted=inserted_count,
                    events_updated=updated_count,
                    duplicates_skipped=skipped_count,
                    errors=error_count,
                    error_message=last_err_msg,
                    duration_ms=duration_ms,
                    timestamp=datetime.now(timezone.utc),
                )

                logger.info(
                    "[%s INGESTION] Fetched: %d | Inserted: %d | Updated: %d | Skipped: %d | Errors: %d (%.1f ms)",
                    source_name.upper(),
                    fetched_count,
                    inserted_count,
                    updated_count,
                    skipped_count,
                    error_count,
                    duration_ms,
                )

            except Exception as source_err:
                duration_ms = (time.perf_counter() - start_time) * 1000.0
                logger.error("Failed ingestion cycle for %s: %s", source_name, source_err)
                result = IngestionResult(
                    source=source_name,
                    success=False,
                    events_fetched=fetched_count,
                    events_inserted=inserted_count,
                    events_updated=updated_count,
                    duplicates_skipped=skipped_count,
                    errors=error_count + 1,
                    error_message=str(source_err),
                    duration_ms=duration_ms,
                    timestamp=datetime.now(timezone.utc),
                )

            ingestion_status.record_result(result)
            results.append(result)

        return results


# Global singleton runner
ingestion_runner = IngestionRunner()

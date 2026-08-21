"""
app/ingestion/status.py — Real-time telemetry tracking of external ingestion pipelines.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.ingestion.base import IngestionResult


class IngestionStatusTracker:
    """
    Thread-safe in-memory status tracker for the incident ingestion system.
    """

    def __init__(self) -> None:
        self.is_running: bool = False
        self.interval_seconds: int = 60
        self.last_attempt_at: Optional[datetime] = None
        self.last_success_at: Optional[datetime] = None
        self.total_cycles: int = 0
        self.total_events_inserted: int = 0
        self.total_events_updated: int = 0
        self.total_duplicates_skipped: int = 0
        self.total_errors: int = 0
        self.last_error: Optional[str] = None
        self.sources: Dict[str, Dict[str, Any]] = {}

    def record_cycle_start(self, interval_seconds: int) -> None:
        self.is_running = True
        self.interval_seconds = interval_seconds
        self.last_attempt_at = datetime.now(timezone.utc)
        self.total_cycles += 1

    def record_result(self, result: IngestionResult) -> None:
        if result.success:
            self.last_success_at = datetime.now(timezone.utc)
            self.total_events_inserted += result.events_inserted
            self.total_events_updated += result.events_updated
            self.total_duplicates_skipped += result.duplicates_skipped
        else:
            self.total_errors += 1
            self.last_error = result.error_message

        self.sources[result.source] = {
            "source": result.source,
            "status": "healthy" if result.success else "degraded",
            "last_run_at": result.timestamp.isoformat(),
            "events_fetched": result.events_fetched,
            "events_inserted": result.events_inserted,
            "events_updated": result.events_updated,
            "duplicates_skipped": result.duplicates_skipped,
            "duration_ms": round(result.duration_ms, 2),
            "last_error": result.error_message,
        }

    def get_status_summary(self) -> Dict[str, Any]:
        """
        Returns a sanitized status report suitable for API endpoints.
        """
        overall_status = "inactive"
        if self.is_running:
            if self.last_success_at:
                overall_status = "healthy"
            elif self.total_errors > 0:
                overall_status = "degraded"
            else:
                overall_status = "active"

        return {
            "status": overall_status,
            "is_running": self.is_running,
            "interval_seconds": self.interval_seconds,
            "last_attempt_at": self.last_attempt_at.isoformat() if self.last_attempt_at else None,
            "last_success_at": self.last_success_at.isoformat() if self.last_success_at else None,
            "total_cycles": self.total_cycles,
            "total_events_inserted": self.total_events_inserted,
            "total_events_updated": self.total_events_updated,
            "total_duplicates_skipped": self.total_duplicates_skipped,
            "total_errors": self.total_errors,
            "last_error": self.last_error,
            "sources": self.sources,
        }


# Global singleton instance
ingestion_status = IngestionStatusTracker()

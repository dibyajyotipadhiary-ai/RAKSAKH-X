"""
app/ingestion/base.py — Source-agnostic ingestion interfaces and data contracts.
"""
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Dict, List, Optional


@dataclass
class RawIncident:
    """
    Standard internal representation of an external incident before DB persistence.
    """
    source: str                          # e.g. "usgs", "cwc", "firms", "ndma"
    source_event_id: str                 # Unique stable ID assigned by the source
    source_url: Optional[str]            # Official source event URL
    hazard_type: str                     # "earthquake", "flood", "fire", etc.
    title: str                           # Normalized descriptive title
    summary: Optional[str]               # Event summary / description
    severity: str                        # "critical", "high", "moderate", "low", "info"
    status: str = "active"               # "active", "updated", "resolved"
    issued_by: str = "External Telemetry Source"
    state: Optional[str] = None          # State / Administrative Province if identifiable
    district: Optional[str] = None       # District / City if identifiable
    confidence_score: float = 90.0       # 0.0 to 100.0 confidence metric
    confidence_breakdown: Optional[Dict[str, float]] = None
    affected_population_raw: Optional[int] = None
    affected_radius_km: Optional[float] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    primary_action: Optional[str] = None
    role_actions: Optional[Dict[str, List[str]]] = None
    issued_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    source_updated_at: Optional[datetime] = None
    raw_payload: Optional[Dict[str, Any]] = None


@dataclass
class IngestionResult:
    """
    Outcome of an ingestion cycle from a single data source adapter.
    """
    source: str
    success: bool
    events_fetched: int = 0
    events_inserted: int = 0
    events_updated: int = 0
    duplicates_skipped: int = 0
    errors: int = 0
    error_message: Optional[str] = None
    duration_ms: float = 0.0
    timestamp: datetime = field(default_factory=datetime.utcnow)


class BaseSourceAdapter(ABC):
    """
    Abstract Base Class for external incident data source adapters.
    """
    @property
    @abstractmethod
    def source_name(self) -> str:
        """Unique identifier for this source (e.g. 'usgs', 'cwc')."""
        pass

    @abstractmethod
    async def fetch_incidents(self) -> List[RawIncident]:
        """
        Fetch external data, parse payloads, and return list of RawIncident objects.
        Must handle its own transport/parsing errors gracefully.
        """
        pass

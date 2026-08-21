"""
app/schemas/flood_history.py — Pydantic models for Flood History & Evidence.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, Field


class FloodHistoryBase(BaseModel):
    event_name: str
    event_type: str
    country: str = "India"
    state: str
    district: str
    city: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_precision: str = "District level"
    event_date: datetime
    end_date: Optional[datetime] = None
    duration_days: Optional[int] = None
    severity: str
    cause: str
    description: str
    affected_population: Optional[int] = None
    rainfall_mm: Optional[float] = None
    rainfall_details: Optional[str] = None
    river_name: Optional[str] = None
    river_level_m: Optional[float] = None
    river_gauge_details: Optional[str] = None
    infrastructure_impact: Optional[str] = None
    evacuation_details: Optional[str] = None
    government_response: Optional[str] = None
    source: str
    source_url: Optional[str] = None
    image_url: Optional[str] = None
    image_credit: Optional[str] = None
    verification_status: str = "VERIFIED"
    confidence_score: float = 95.0


class FloodHistoryCreate(FloodHistoryBase):
    pass


class FloodHistoryResponse(FloodHistoryBase):
    id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class FloodEvidencePhotoCard(BaseModel):
    id: str
    photo_url: str
    title: str
    city: Optional[str] = None
    district: str
    state: str
    country: str = "India"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_precision: str  # "Exact", "Locality", "District level", "Riparian Basin"
    date_formatted: str
    event_year: int
    what_happened: str
    cause_mechanism: str
    flood_type: str
    severity: str
    source_name: str
    verification_status: str  # "VERIFIED", "PARTIALLY VERIFIED", "UNVERIFIED"
    source_url: Optional[str] = None
    image_credit: Optional[str] = None
    confidence_level: str  # "High (98%)", "High (96%)", etc.
    rainfall_info: Optional[str] = None
    river_info: Optional[str] = None
    impact_summary: Optional[str] = None
    timeline_steps: List[Dict[str, str]] = Field(default_factory=list)


class FloodStateRiskSummary(BaseModel):
    state: str
    total_events: int
    critical_events: int
    high_events: int
    moderate_events: int
    affected_districts: List[str]
    total_affected_population: int
    primary_causes: List[str]


class FloodAnalyticsReport(BaseModel):
    total_historical_events: int
    total_verified_photos: int
    total_states_analyzed: int
    total_affected_population_recorded: int
    yearly_trend: List[Dict[str, Any]]
    monthly_seasonality: List[Dict[str, Any]]
    state_breakdown: List[FloodStateRiskSummary]
    severity_distribution: Dict[str, int]
    cause_distribution: Dict[str, int]
    flood_type_distribution: Dict[str, int]
    rainfall_correlation_points: List[Dict[str, Any]]
    river_discharge_correlation_points: List[Dict[str, Any]]
    infrastructure_impact_summary: Dict[str, int]
    last_updated: str
    provenance_source: str = "NDMA / CWC / IMD / State SDMAs Multi-Decadal Flood Ledger"

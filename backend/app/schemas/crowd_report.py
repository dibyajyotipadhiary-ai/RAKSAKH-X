"""
app/schemas/crowd_report.py — Pydantic schemas for CrowdReport entities.
Matches the TypeScript CrowdReportItem and CrowdReportFormValues types.
"""
from __future__ import annotations

from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, Field

# ── Enum literals (matching TypeScript types) ─────────────────────────────────

CrowdReportCategoryEnum = Literal[
    "flood", "fire", "earthquake", "road_blockage", "building_damage",
    "bridge_damage", "landslide", "cyclone_damage", "power_failure", "other",
]

CrowdReportSeverityEnum = Literal["critical", "high", "medium", "low"]

CrowdReportStatusEnum = Literal[
    "pending", "under_review", "verified", "rejected", "expired"
]


# ── Media schema ──────────────────────────────────────────────────────────────

class CrowdReportMediaResponse(BaseModel):
    id: str
    type: Literal["image", "video"]
    url: str
    caption: Optional[str] = None


# ── Coordinates ───────────────────────────────────────────────────────────────

class CoordinatesSchema(BaseModel):
    lat: float
    lng: float


# ── Base ──────────────────────────────────────────────────────────────────────

class CrowdReportBase(BaseModel):
    category: CrowdReportCategoryEnum
    severity: CrowdReportSeverityEnum
    location: str = Field(..., min_length=3, max_length=500)
    district: str = Field(..., min_length=2, max_length=200)
    state: str = Field(..., min_length=2, max_length=200)
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)
    description: str = Field(..., min_length=10, max_length=1000)
    reporter_name: str = Field(..., min_length=2, max_length=200)
    reporter_phone: Optional[str] = None


# ── Create ────────────────────────────────────────────────────────────────────

class CrowdReportCreate(CrowdReportBase):
    """Maps to CrowdReportFormValues on the frontend."""
    pass


# ── Update ────────────────────────────────────────────────────────────────────

class CrowdReportUpdate(BaseModel):
    status: Optional[CrowdReportStatusEnum] = None
    description: Optional[str] = Field(None, min_length=10, max_length=1000)
    severity: Optional[CrowdReportSeverityEnum] = None
    confidence_score: Optional[int] = Field(None, ge=0, le=100)


# ── Response ──────────────────────────────────────────────────────────────────

class CrowdReportResponse(BaseModel):
    """
    Maps to CrowdReportItem on the TypeScript frontend.
    Field names intentionally mirror the TS interface for easy consumption.
    """
    id: str
    title: Optional[str]
    category: CrowdReportCategoryEnum
    severity: CrowdReportSeverityEnum
    status: CrowdReportStatusEnum
    location: Optional[str]
    district: Optional[str]
    state: Optional[str]
    coordinates: CoordinatesSchema
    description: Optional[str]
    reporterName: Optional[str]
    reporterRole: Optional[str]
    reporterReliabilityPct: Optional[int]
    confidenceScore: Optional[int]
    timestamp: str           # ISO string — matches frontend CrowdReportItem.timestamp
    upvotes: int
    media: List[CrowdReportMediaResponse]

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_row(cls, row: object) -> "CrowdReportResponse":
        """Build response from SQLAlchemy ORM row."""
        return cls(
            id=row.id,
            title=row.title or row.location or "Untitled Report",
            category=row.category,
            severity=row.severity,
            status=row.status,
            location=row.location or "",
            district=row.district or "",
            state=row.state or "",
            coordinates=CoordinatesSchema(
                lat=float(row.latitude or 0),
                lng=float(row.longitude or 0),
            ),
            description=row.description or "",
            reporterName=row.reporter_name or "Anonymous",
            reporterRole=row.reporter_role or "Citizen Reporter",
            reporterReliabilityPct=row.reporter_reliability_pct,
            confidenceScore=row.confidence_score,
            timestamp=row.created_at.isoformat() if row.created_at else "",
            upvotes=row.upvotes or 0,
            media=row.media or [],
        )


# ── Upvote response ───────────────────────────────────────────────────────────

class UpvoteResponse(BaseModel):
    id: str
    upvotes: int

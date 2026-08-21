"""
app/routers/hazards.py — Hazard CRUD endpoints with filtering.
"""
from __future__ import annotations

import logging
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.common import ApiResponse
from app.schemas.hazard import (
    HazardCreate,
    HazardFilters,
    HazardResponse,
    HazardUpdate,
)
from app.services import hazard_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/hazards", tags=["hazards"])


@router.get("", response_model=ApiResponse[List[HazardResponse]])
async def list_hazards(
    type: Optional[str] = Query(None, description="Hazard type filter"),
    severity: Optional[str] = Query(None, description="Severity filter"),
    status: Optional[str] = Query(None, description="Status filter"),
    state: Optional[str] = Query(None, description="State filter"),
    min_confidence: Optional[float] = Query(None, ge=0, le=100),
    lat: Optional[float] = Query(None, ge=-90, le=90, description="Center latitude for radius search"),
    lng: Optional[float] = Query(None, ge=-180, le=180, description="Center longitude for radius search"),
    radius_km: Optional[float] = Query(None, gt=0, description="Search radius in km"),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[List[HazardResponse]]:
    """
    List all hazards with optional filters.

    Supports geographic radius search via `lat`, `lng`, `radius_km`.
    Uses Redis caching (TTL configured in settings).
    """
    filters = HazardFilters(
        type=type,
        severity=severity,
        status=status,
        state=state,
        min_confidence=min_confidence,
        lat=lat,
        lng=lng,
        radius_km=radius_km,
        page=page,
        page_size=page_size,
    )
    hazards = await hazard_service.get_hazards(db, filters)
    return ApiResponse(data=hazards)


@router.get("/{hazard_id}", response_model=ApiResponse[HazardResponse])
async def get_hazard(
    hazard_id: str,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[HazardResponse]:
    """Get a single hazard by ID."""
    hazard = await hazard_service.get_hazard_by_id(db, hazard_id)
    if not hazard:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "Hazard not found", "code": "HAZARD_NOT_FOUND"},
        )
    return ApiResponse(data=hazard)


@router.post(
    "",
    response_model=ApiResponse[HazardResponse],
    status_code=status.HTTP_201_CREATED,
)
async def create_hazard(
    payload: HazardCreate,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[HazardResponse]:
    """Create a new hazard record."""
    hazard = await hazard_service.create_hazard(db, payload)
    return ApiResponse(data=hazard, message="Hazard created successfully")


@router.patch("/{hazard_id}", response_model=ApiResponse[HazardResponse])
async def update_hazard(
    hazard_id: str,
    payload: HazardUpdate,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[HazardResponse]:
    """Partially update a hazard record."""
    hazard = await hazard_service.update_hazard(db, hazard_id, payload)
    if not hazard:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "Hazard not found", "code": "HAZARD_NOT_FOUND"},
        )
    return ApiResponse(data=hazard, message="Hazard updated successfully")


@router.delete("/{hazard_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_hazard(
    hazard_id: str,
    db: AsyncSession = Depends(get_db),
) -> None:
    """Delete a hazard record."""
    deleted = await hazard_service.delete_hazard(db, hazard_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "Hazard not found", "code": "HAZARD_NOT_FOUND"},
        )

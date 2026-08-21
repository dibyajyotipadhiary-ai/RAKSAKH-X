"""
app/routers/fires.py — FastAPI endpoints for Real Satellite Fire Telemetry.
"""
from __future__ import annotations

import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from app.schemas.fire import FireClusterData, FireClusterListResponse
from app.services.fire_service import fire_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/fires", tags=["Satellite Thermal Hotspot Monitor"])


@router.get(
    "",
    response_model=FireClusterListResponse,
    summary="Get real satellite fire clusters from NASA EONET & MODIS-FIRMS",
    description="Fetches active thermal hotspot detections, affected area in hectares, and surface wind vectors.",
)
async def get_fire_clusters(
    state: Optional[str] = Query(None, description="Filter by state name"),
) -> FireClusterListResponse:
    """Fetch live satellite fire cluster telemetries."""
    try:
        clusters = await fire_service.get_fire_clusters(state=state)
        return FireClusterListResponse(
            success=True,
            count=len(clusters),
            data=clusters,
        )
    except Exception as exc:
        logger.exception("Error in GET /fires: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve satellite fire telemetry data",
        )


@router.get(
    "/{cluster_id}",
    response_model=FireClusterData,
    summary="Get single satellite fire cluster telemetry by ID",
    description="Returns detailed thermal hotspot telemetry for a specific fire cluster ID.",
)
async def get_fire_cluster_by_id(cluster_id: str) -> FireClusterData:
    """Fetch single fire cluster telemetry by ID."""
    try:
        cluster = await fire_service.get_fire_cluster_by_id(cluster_id)
        if not cluster:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Fire cluster with ID '{cluster_id}' not found",
            )
        return cluster
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Error in GET /fires/%s: %s", cluster_id, exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve satellite fire cluster telemetry",
        )

"""
app/routers/observations.py — Observation CRUD endpoints.
"""
from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.observation import Observation
from app.schemas.common import ApiResponse
from app.schemas.observation import ObservationCreate, ObservationResponse, ObservationUpdate

router = APIRouter(prefix="/observations", tags=["observations"])


@router.get("", response_model=ApiResponse[List[ObservationResponse]])
async def list_observations(
    hazard_id: Optional[str] = Query(None),
    source_type: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[List[ObservationResponse]]:
    stmt = select(Observation).order_by(Observation.observed_at.desc())
    if hazard_id:
        stmt = stmt.where(Observation.hazard_id == hazard_id)
    if source_type:
        stmt = stmt.where(Observation.source_type == source_type)
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(stmt)
    rows = result.scalars().all()
    return ApiResponse(data=[ObservationResponse.model_validate(r) for r in rows])


@router.get("/{obs_id}", response_model=ApiResponse[ObservationResponse])
async def get_observation(obs_id: str, db: AsyncSession = Depends(get_db)) -> ApiResponse[ObservationResponse]:
    result = await db.execute(select(Observation).where(Observation.id == obs_id))
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Observation not found", "code": "OBS_NOT_FOUND"})
    return ApiResponse(data=ObservationResponse.model_validate(row))


@router.post("", response_model=ApiResponse[ObservationResponse], status_code=201)
async def create_observation(payload: ObservationCreate, db: AsyncSession = Depends(get_db)) -> ApiResponse[ObservationResponse]:
    obs = Observation(**payload.model_dump())
    db.add(obs)
    await db.flush()
    await db.refresh(obs)
    return ApiResponse(data=ObservationResponse.model_validate(obs))


@router.patch("/{obs_id}", response_model=ApiResponse[ObservationResponse])
async def update_observation(obs_id: str, payload: ObservationUpdate, db: AsyncSession = Depends(get_db)) -> ApiResponse[ObservationResponse]:
    result = await db.execute(select(Observation).where(Observation.id == obs_id))
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Observation not found", "code": "OBS_NOT_FOUND"})
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(row, field, value)
    await db.flush()
    await db.refresh(row)
    return ApiResponse(data=ObservationResponse.model_validate(row))


@router.delete("/{obs_id}", status_code=204)
async def delete_observation(obs_id: str, db: AsyncSession = Depends(get_db)) -> None:
    result = await db.execute(select(Observation).where(Observation.id == obs_id))
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Observation not found", "code": "OBS_NOT_FOUND"})
    await db.delete(row)

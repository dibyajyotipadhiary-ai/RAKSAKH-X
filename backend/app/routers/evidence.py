"""
app/routers/evidence.py — Evidence CRUD endpoints.
"""
from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.evidence import Evidence
from app.schemas.common import ApiResponse
from app.schemas.evidence import EvidenceCreate, EvidenceResponse, EvidenceUpdate

router = APIRouter(prefix="/evidence", tags=["evidence"])


@router.get("", response_model=ApiResponse[List[EvidenceResponse]])
async def list_evidence(
    hazard_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[List[EvidenceResponse]]:
    stmt = select(Evidence).order_by(Evidence.timestamp.desc())
    if hazard_id:
        stmt = stmt.where(Evidence.hazard_id == hazard_id)
    if status:
        stmt = stmt.where(Evidence.status == status)
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(stmt)
    rows = result.scalars().all()
    return ApiResponse(data=[EvidenceResponse.model_validate(r) for r in rows])


@router.get("/{evidence_id}", response_model=ApiResponse[EvidenceResponse])
async def get_evidence(evidence_id: str, db: AsyncSession = Depends(get_db)) -> ApiResponse[EvidenceResponse]:
    result = await db.execute(select(Evidence).where(Evidence.id == evidence_id))
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Evidence not found", "code": "EVIDENCE_NOT_FOUND"})
    return ApiResponse(data=EvidenceResponse.model_validate(row))


@router.post("", response_model=ApiResponse[EvidenceResponse], status_code=201)
async def create_evidence(payload: EvidenceCreate, db: AsyncSession = Depends(get_db)) -> ApiResponse[EvidenceResponse]:
    ev = Evidence(**payload.model_dump())
    db.add(ev)
    await db.flush()
    await db.refresh(ev)
    return ApiResponse(data=EvidenceResponse.model_validate(ev))


@router.patch("/{evidence_id}", response_model=ApiResponse[EvidenceResponse])
async def update_evidence(evidence_id: str, payload: EvidenceUpdate, db: AsyncSession = Depends(get_db)) -> ApiResponse[EvidenceResponse]:
    result = await db.execute(select(Evidence).where(Evidence.id == evidence_id))
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Evidence not found", "code": "EVIDENCE_NOT_FOUND"})
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(row, field, value)
    await db.flush()
    await db.refresh(row)
    return ApiResponse(data=EvidenceResponse.model_validate(row))


@router.delete("/{evidence_id}", status_code=204)
async def delete_evidence(evidence_id: str, db: AsyncSession = Depends(get_db)) -> None:
    result = await db.execute(select(Evidence).where(Evidence.id == evidence_id))
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Evidence not found", "code": "EVIDENCE_NOT_FOUND"})
    await db.delete(row)

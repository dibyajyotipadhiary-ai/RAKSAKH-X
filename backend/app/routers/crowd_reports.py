"""
app/routers/crowd_reports.py — Crowd Report CRUD + upvote endpoints.
This is the primary migrated module: React → FastAPI → PostgreSQL.
Supabase Realtime is still preserved in the frontend for live updates.
"""
from __future__ import annotations

import logging
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.common import ApiResponse
from app.schemas.crowd_report import (
    CrowdReportCreate,
    CrowdReportResponse,
    CrowdReportUpdate,
    UpvoteResponse,
)
from app.services import crowd_report_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/crowd-reports", tags=["crowd-reports"])


@router.get("", response_model=ApiResponse[List[CrowdReportResponse]])
async def list_reports(
    status: Optional[str] = Query(None, description="Filter by status"),
    category: Optional[str] = Query(None, description="Filter by category"),
    state: Optional[str] = Query(None, description="Filter by state"),
    page: int = Query(1, ge=1),
    page_size: int = Query(100, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[List[CrowdReportResponse]]:
    """
    List crowd reports. Supports filters and pagination.
    Response matches the TypeScript CrowdReportItem[] type.
    """
    reports = await crowd_report_service.get_reports(
        db,
        status=status,
        category=category,
        state=state,
        page=page,
        page_size=page_size,
    )
    return ApiResponse(data=reports)


@router.get("/{report_id}", response_model=ApiResponse[CrowdReportResponse])
async def get_report(
    report_id: str,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[CrowdReportResponse]:
    """Get a single crowd report by ID."""
    report = await crowd_report_service.get_report_by_id(db, report_id)
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "Report not found", "code": "REPORT_NOT_FOUND"},
        )
    return ApiResponse(data=report)


@router.post(
    "",
    response_model=ApiResponse[CrowdReportResponse],
    status_code=status.HTTP_201_CREATED,
)
async def submit_report(
    payload: CrowdReportCreate,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[CrowdReportResponse]:
    """
    Submit a new crowd report.
    Accepts the same fields as CrowdReportFormValues (TypeScript frontend).
    """
    report = await crowd_report_service.create_report(db, payload)
    return ApiResponse(data=report, message="Report submitted successfully")


@router.patch("/{report_id}", response_model=ApiResponse[CrowdReportResponse])
async def update_report(
    report_id: str,
    payload: CrowdReportUpdate,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[CrowdReportResponse]:
    """Update crowd report status, severity or confidence."""
    report = await crowd_report_service.update_report(db, report_id, payload)
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "Report not found", "code": "REPORT_NOT_FOUND"},
        )
    return ApiResponse(data=report, message="Report updated")


@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_report(
    report_id: str,
    db: AsyncSession = Depends(get_db),
) -> None:
    """Delete a crowd report."""
    deleted = await crowd_report_service.delete_report(db, report_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "Report not found", "code": "REPORT_NOT_FOUND"},
        )


@router.post("/{report_id}/upvote", response_model=ApiResponse[UpvoteResponse])
async def upvote_report(
    report_id: str,
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[UpvoteResponse]:
    """
    Increment the upvote count for a crowd report.
    Uses SELECT FOR UPDATE to prevent race conditions.
    """
    result = await crowd_report_service.upvote_report(db, report_id)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "Report not found", "code": "REPORT_NOT_FOUND"},
        )
    return ApiResponse(data=result, message="Report upvoted")

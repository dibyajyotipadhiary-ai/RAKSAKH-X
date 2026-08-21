"""
app/routers/ingestion.py — Endpoints for incident ingestion health, status, and manual sync triggers.
"""
from __future__ import annotations

from typing import Any, Dict

from fastapi import APIRouter, BackgroundTasks

from app.core.database import get_db_context
from app.ingestion.runner import ingestion_runner
from app.ingestion.status import ingestion_status
from app.schemas.common import ApiResponse

router = APIRouter(prefix="/ingestion", tags=["Incident Ingestion"])


@router.get("/status", response_model=ApiResponse[Dict[str, Any]])
async def get_ingestion_status() -> ApiResponse[Dict[str, Any]]:
    """
    Returns real-time health telemetry for the automated external incident ingestion pipeline.
    """
    status_report = ingestion_status.get_status_summary()
    return ApiResponse(data=status_report, message="Ingestion pipeline status")


@router.post("/trigger", response_model=ApiResponse[Dict[str, Any]])
async def trigger_ingestion_cycle(background_tasks: BackgroundTasks) -> ApiResponse[Dict[str, Any]]:
    """
    Manually triggers an immediate ingestion cycle across all active incident sources.
    """
    background_tasks.add_task(ingestion_runner.run_cycle, get_db_context)
    return ApiResponse(
        data={"triggered": True, "message": "Manual ingestion cycle queued"},
        message="Ingestion cycle initiated",
    )

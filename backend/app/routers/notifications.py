"""
app/routers/notifications.py — Notification CRUD endpoints.
"""
from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.notification import Notification
from app.schemas.common import ApiResponse
from app.schemas.notification import NotificationCreate, NotificationResponse, NotificationUpdate

from sqlalchemy import func, update

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("/unread-count", response_model=ApiResponse[dict])
async def get_unread_count(
    user_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[dict]:
    stmt = select(func.count(Notification.id)).where(Notification.is_read == False)
    if user_id:
        stmt = stmt.where(Notification.user_id == user_id)
    result = await db.execute(stmt)
    count = result.scalar() or 0
    return ApiResponse(data={"unread_count": count})


@router.post("/mark-all-read", response_model=ApiResponse[dict])
async def mark_all_read(
    user_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[dict]:
    stmt = update(Notification).where(Notification.is_read == False).values(is_read=True)
    if user_id:
        stmt = stmt.where(Notification.user_id == user_id)
    await db.execute(stmt)
    await db.commit()
    return ApiResponse(data={"success": True}, message="All notifications marked as read")


@router.get("", response_model=ApiResponse[List[NotificationResponse]])

async def list_notifications(
    user_id: Optional[str] = Query(None),
    is_read: Optional[bool] = Query(None),
    type: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
) -> ApiResponse[List[NotificationResponse]]:
    stmt = select(Notification).order_by(Notification.created_at.desc())
    if user_id:
        stmt = stmt.where(Notification.user_id == user_id)
    if is_read is not None:
        stmt = stmt.where(Notification.is_read == is_read)
    if type:
        stmt = stmt.where(Notification.type == type)
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(stmt)
    rows = result.scalars().all()
    return ApiResponse(data=[NotificationResponse.model_validate(r) for r in rows])


@router.get("/{notif_id}", response_model=ApiResponse[NotificationResponse])
async def get_notification(notif_id: str, db: AsyncSession = Depends(get_db)) -> ApiResponse[NotificationResponse]:
    result = await db.execute(select(Notification).where(Notification.id == notif_id))
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Notification not found", "code": "NOTIF_NOT_FOUND"})
    return ApiResponse(data=NotificationResponse.model_validate(row))


@router.post("", response_model=ApiResponse[NotificationResponse], status_code=201)
async def create_notification(payload: NotificationCreate, db: AsyncSession = Depends(get_db)) -> ApiResponse[NotificationResponse]:
    notif = Notification(**payload.model_dump())
    db.add(notif)
    await db.flush()
    await db.refresh(notif)
    return ApiResponse(data=NotificationResponse.model_validate(notif))


@router.patch("/{notif_id}", response_model=ApiResponse[NotificationResponse])
async def update_notification(notif_id: str, payload: NotificationUpdate, db: AsyncSession = Depends(get_db)) -> ApiResponse[NotificationResponse]:
    result = await db.execute(select(Notification).where(Notification.id == notif_id))
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Notification not found", "code": "NOTIF_NOT_FOUND"})
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(row, field, value)
    await db.flush()
    await db.refresh(row)
    return ApiResponse(data=NotificationResponse.model_validate(row))


@router.delete("/{notif_id}", status_code=204)
async def delete_notification(notif_id: str, db: AsyncSession = Depends(get_db)) -> None:
    result = await db.execute(select(Notification).where(Notification.id == notif_id))
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Notification not found", "code": "NOTIF_NOT_FOUND"})
    await db.delete(row)

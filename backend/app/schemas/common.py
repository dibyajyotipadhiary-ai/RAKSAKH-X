"""
app/schemas/common.py — Shared Pydantic types and the ApiResponse[T] wrapper.
Matches the TypeScript ApiResponse<T> interface used by the frontend.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Generic, Optional, TypeVar

from pydantic import BaseModel, field_serializer

T = TypeVar("T")


class ApiResponse(BaseModel, Generic[T]):
    """Standard API response envelope matching the TypeScript type."""
    success: bool = True
    data: T
    message: Optional[str] = None
    timestamp: str = ""

    def model_post_init(self, __context: object) -> None:
        if not self.timestamp:
            self.timestamp = datetime.now(timezone.utc).isoformat()


class ApiError(BaseModel):
    """Standard error response."""
    success: bool = False
    error: str
    code: str = "UNKNOWN_ERROR"
    details: Optional[dict] = None
    timestamp: str = ""

    def model_post_init(self, __context: object) -> None:
        if not self.timestamp:
            self.timestamp = datetime.now(timezone.utc).isoformat()


class PaginatedResponse(BaseModel, Generic[T]):
    """Paginated collection response."""
    items: list[T]
    total: int
    page: int
    page_size: int
    total_pages: int


class Coordinates(BaseModel):
    lat: float
    lng: float

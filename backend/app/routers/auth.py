"""
app/routers/auth.py — Authentication and user management endpoints.
"""
from __future__ import annotations

import logging
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import (
    create_access_token,
    get_current_user,
    get_password_hash,
    require_current_user,
    verify_password,
)
from app.models.user import User

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["auth"])


# ── Schemas ───────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Optional[str] = "public"
    organisation: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    phone: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserProfileResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    organisation: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None


class AuthResponse(BaseModel):
    success: bool = True
    access_token: str
    token_type: str = "bearer"
    user: UserProfileResponse


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(
    req: RegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthResponse:
    """Register a new user account."""
    # Check if user with email already exists
    existing = await db.execute(select(User).where(User.email == req.email.lower()))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists",
        )

    user_id = str(uuid.uuid4())
    hashed_pwd = get_password_hash(req.password)

    new_user = User(
        id=user_id,
        name=req.name,
        email=req.email.lower(),
        password_hash=hashed_pwd,
        role=req.role or "public",
        organisation=req.organisation,
        state=req.state,
        district=req.district,
        phone=req.phone,
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    token = create_access_token({"sub": new_user.id, "email": new_user.email, "role": new_user.role})

    return AuthResponse(
        access_token=token,
        user=UserProfileResponse(
            id=new_user.id,
            name=new_user.name,
            email=new_user.email,
            role=new_user.role,
            organisation=new_user.organisation,
            state=new_user.state,
            district=new_user.district,
            phone=new_user.phone,
            avatar_url=new_user.avatar_url,
        ),
    )


@router.post("/login", response_model=AuthResponse)
async def login(
    req: LoginRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthResponse:
    """Authenticate with email and password."""
    result = await db.execute(select(User).where(User.email == req.email.lower()))
    user = result.scalar_one_or_none()

    if not user or not user.password_hash or not verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token({"sub": user.id, "email": user.email, "role": user.role})

    return AuthResponse(
        access_token=token,
        user=UserProfileResponse(
            id=user.id,
            name=user.name,
            email=user.email,
            role=user.role,
            organisation=user.organisation,
            state=user.state,
            district=user.district,
            phone=user.phone,
            avatar_url=user.avatar_url,
        ),
    )


@router.get("/me", response_model=UserProfileResponse)
async def get_current_user_profile(
    user: User = Depends(require_current_user),
) -> UserProfileResponse:
    """Get the profile of the currently logged-in user."""
    return UserProfileResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role,
        organisation=user.organisation,
        state=user.state,
        district=user.district,
        phone=user.phone,
        avatar_url=user.avatar_url,
    )


@router.post("/logout")
async def logout() -> dict:
    """Acknowledge user logout."""
    return {"success": True, "message": "Logged out successfully"}

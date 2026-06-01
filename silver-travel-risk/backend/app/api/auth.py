"""Auth API — 登录/注册/Token 刷新."""

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, field_validator
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.db.database import get_db
from app.models.user import User
from app.schemas.common import APIResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginRequest(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        v = v.strip().lower()
        if "@" not in v or len(v) < 5:
            raise ValueError("无效的邮箱地址")
        return v

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v.encode("utf-8")) > 72:
            raise ValueError("密码不能超过 72 字节")
        return v


class RegisterRequest(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        v = v.strip().lower()
        if "@" not in v or len(v) < 5:
            raise ValueError("无效的邮箱地址")
        return v

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("密码至少 8 位")
        if len(v.encode("utf-8")) > 72:
            raise ValueError("密码不能超过 72 字节")
        return v


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: dict


@router.post("/register")
async def register(body: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """注册新用户."""
    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="该邮箱已注册",
        )
    user = User(
        email=body.email,
        password_hash=hash_password(body.password),
        role="user",
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    token = create_access_token(str(user.id), user.email, user.role, str(user.agency_id) if user.agency_id else None)

    return APIResponse(success=True, code="OK", message="注册成功", data={
        "access_token": token,
        "token_type": "bearer",
        "expires_in": 1440 * 60,
        "user": {
            "id": str(user.id),
            "email": user.email,
            "role": user.role,
            "agency_id": str(user.agency_id) if user.agency_id else None,
        },
    })


@router.post("/login")
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
    """用户登录."""
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()

    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="邮箱或密码错误",
        )

    token = create_access_token(str(user.id), user.email, user.role, str(user.agency_id) if user.agency_id else None)

    return APIResponse(success=True, code="OK", data={
        "access_token": token,
        "token_type": "bearer",
        "expires_in": 1440 * 60,
        "user": {
            "id": str(user.id),
            "email": user.email,
            "role": user.role,
            "agency_id": str(user.agency_id) if user.agency_id else None,
        },
    })


@router.get("/me")
async def me(user: dict = Depends(get_current_user)):
    """获取当前用户信息."""
    if user["role"] == "anonymous":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED)
    return APIResponse(success=True, code="OK", data=user)

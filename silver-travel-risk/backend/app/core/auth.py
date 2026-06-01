"""JWT 认证 — Token 签发/验证 + FastAPI 依赖注入."""

from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
import bcrypt

from app.config import settings

security_scheme = HTTPBearer(auto_error=False)

ALGORITHM = settings.JWT_ALGORITHM
SECRET_KEY = settings.JWT_SECRET
EXPIRE_MINUTES = settings.JWT_EXPIRE_MINUTES


def _password_bytes(password: str) -> bytes:
    data = password.encode("utf-8")
    if len(data) > 72:
        raise ValueError("密码不能超过 72 字节")
    return data


def hash_password(password: str) -> str:
    return bcrypt.hashpw(_password_bytes(password), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(_password_bytes(plain), hashed.encode("utf-8"))
    except (TypeError, ValueError):
        return False


def create_access_token(
    user_id: str,
    email: str,
    role: str = "user",
    agency_id: str | None = None,
) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "agency_id": agency_id,
        "iat": now,
        "exp": now + timedelta(minutes=EXPIRE_MINUTES),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_access_token(token: str) -> dict | None:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security_scheme),
) -> dict:
    """FastAPI 依赖 — 从 Bearer token 提取当前用户, 默认要求认证。"""
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="未认证",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_access_token(credentials.credentials)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="无效或过期的访问令牌",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="访问令牌缺少用户标识",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return {
        "user_id": payload.get("sub", ""),
        "email": payload.get("email", ""),
        "role": payload.get("role", "user"),
        "agency_id": payload.get("agency_id"),
    }


async def get_optional_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security_scheme),
) -> dict:
    """显式允许匿名访问的依赖。业务路由默认不应使用此依赖。"""
    if credentials is None:
        return {"user_id": "", "email": "", "role": "anonymous", "agency_id": None}

    payload = decode_access_token(credentials.credentials)
    if payload is None:
        return {"user_id": "", "email": "", "role": "anonymous", "agency_id": None}

    return {
        "user_id": payload.get("sub", ""),
        "email": payload.get("email", ""),
        "role": payload.get("role", "user"),
        "agency_id": payload.get("agency_id"),
    }


def require_role(*roles: str):
    """依赖工厂 — 要求用户具有指定角色之一。

    Usage:
        @router.post("/admin")
        async def admin_route(user: dict = Depends(require_role("admin"))):
            ...
    """

    async def _require(user: dict = Depends(get_current_user)) -> dict:
        if user["role"] not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"需要 {', '.join(roles)} 权限",
            )
        return user

    return _require

"""特性开关 Admin API — 灰度发布运行时控制."""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.auth import require_role
from app.core.feature_flags import flags
from app.core.logging import get_logger
from app.schemas.common import APIResponse

logger = get_logger(__name__)
router = APIRouter(prefix="/api/admin/feature-flags", tags=["feature-flags"])


class FlagUpdateRequest(BaseModel):
    enabled: bool
    grayscale_pct: int | None = None


@router.get("")
async def list_flags(user: dict = Depends(require_role("admin"))):
    return APIResponse(success=True, code="OK", data=flags.list_flags())


@router.get("/{key}")
async def get_flag(key: str, user: dict = Depends(require_role("admin"))):
    if key not in flags._definitions:
        raise HTTPException(404, f"Unknown flag: {key}")
    return APIResponse(success=True, code="OK", data={
        "key": key,
        "enabled": flags.enabled(key),
        "definition": flags._definitions[key].model_dump(),
    })


@router.put("/{key}")
async def update_flag(key: str, body: FlagUpdateRequest, user: dict = Depends(require_role("admin"))):
    if key not in flags._definitions:
        raise HTTPException(404, f"Unknown flag: {key}")

    flags.set_override(key, body.enabled)
    if body.grayscale_pct is not None:
        flags._definitions[key].grayscale_pct = max(0, min(100, body.grayscale_pct))

    logger.info("feature_flag_updated", key=key, enabled=body.enabled,
                grayscale_pct=body.grayscale_pct, user=user.get("sub", "unknown"))

    return APIResponse(success=True, code="OK", data={
        "key": key,
        "enabled": flags.enabled(key),
        "grayscale_pct": flags._definitions[key].grayscale_pct,
    })


@router.delete("/{key}")
async def reset_flag(key: str, user: dict = Depends(require_role("admin"))):
    if key not in flags._definitions:
        raise HTTPException(404, f"Unknown flag: {key}")
    flags._overrides.pop(key, None)
    logger.info("feature_flag_reset", key=key, user=user.get("sub", "unknown"))
    return APIResponse(success=True, code="OK", data={
        "key": key,
        "enabled": flags.enabled(key),
        "message": "已恢复为默认值",
    })

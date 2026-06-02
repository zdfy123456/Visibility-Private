"""Ownership helpers for authenticated data access."""

from __future__ import annotations

import uuid

from fastapi import HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

SYSTEM_OWNER_ID = uuid.UUID("00000000-0000-0000-0000-000000000000")


def current_user_uuid(user: dict) -> uuid.UUID:
    try:
        return uuid.UUID(str(user.get("user_id", "")))
    except ValueError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="无效用户") from None


def current_agency_uuid(user: dict) -> uuid.UUID | None:
    raw = user.get("agency_id")
    if not raw:
        return None
    try:
        return uuid.UUID(str(raw))
    except ValueError:
        return None


def is_admin(user: dict) -> bool:
    return user.get("role") == "admin"


def assign_owner(instance, user: dict):
    instance.user_id = current_user_uuid(user)
    if hasattr(instance, "agency_id"):
        instance.agency_id = current_agency_uuid(user)
    return instance


def ownership_filter(model, user: dict):
    if is_admin(user):
        return None
    user_id = current_user_uuid(user)
    agency_id = current_agency_uuid(user)
    clauses = [model.user_id == user_id]
    if agency_id is not None and hasattr(model, "agency_id"):
        clauses.append(model.agency_id == agency_id)
    return or_(*clauses)


async def get_owned_by_id(
    db: AsyncSession,
    model,
    entity_id,
    user: dict,
):
    stmt = select(model).where(model.id == entity_id)
    clause = ownership_filter(model, user)
    if clause is not None:
        stmt = stmt.where(clause)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()

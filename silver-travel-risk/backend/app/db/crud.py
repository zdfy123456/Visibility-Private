"""通用异步 CRUD 辅助函数."""

from collections.abc import Sequence
from typing import Any
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import Base


async def get_by_id(db: AsyncSession, model: type[Base], entity_id: UUID) -> Base | None:
    result = await db.execute(select(model).where(model.id == entity_id))
    return result.scalar_one_or_none()


async def list_all(
    db: AsyncSession,
    model: type[Base],
    page: int = 1,
    limit: int = 20,
    order_by: Any = None,
    where_clause: Any = None,
) -> tuple[Sequence[Base], int]:
    offset = (page - 1) * limit
    stmt = select(model).offset(offset).limit(limit)
    count_stmt = select(func.count()).select_from(model)
    if where_clause is not None:
        stmt = stmt.where(where_clause)
        count_stmt = count_stmt.where(where_clause)
    if order_by is not None:
        stmt = stmt.order_by(order_by)
    result = await db.execute(stmt)
    items = result.scalars().all()

    count_result = await db.execute(count_stmt)
    total = count_result.scalar() or 0

    return items, total


async def create(db: AsyncSession, instance: Base) -> Base:
    db.add(instance)
    await db.commit()
    await db.refresh(instance)
    return instance


async def delete(db: AsyncSession, model: type[Base], entity_id: UUID) -> bool:
    instance = await get_by_id(db, model, entity_id)
    if instance is None:
        return False
    await db.delete(instance)
    await db.commit()
    return True

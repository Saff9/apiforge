from datetime import datetime

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, ConfigDict
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.log import AppLog
from app.models.user import User

router = APIRouter()


class LogEntry(BaseModel):
    id: int
    level: str
    logger: str
    message: str
    size_bytes: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class LogListResponse(BaseModel):
    total_size_bytes: int
    items: list[LogEntry]


@router.get("", response_model=LogListResponse)
async def list_logs(
    limit: int = Query(default=50, ge=1, le=200),
    _current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    total_result = await db.execute(select(func.coalesce(func.sum(AppLog.size_bytes), 0)))
    total_size_bytes = int(total_result.scalar_one())

    result = await db.execute(select(AppLog).order_by(AppLog.id.desc()).limit(limit))
    items = list(result.scalars().all())
    return LogListResponse(total_size_bytes=total_size_bytes, items=items)

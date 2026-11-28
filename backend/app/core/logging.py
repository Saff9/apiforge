import logging
import sys

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import async_session
from app.models.log import AppLog

MAX_DB_LOG_BYTES = 30 * 1024 * 1024  # 30 MB
_ROW_OVERHEAD_BYTES = 64


def setup_logging() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        stream=sys.stdout,
        force=True,
    )


def estimate_log_bytes(level: str, logger_name: str, message: str) -> int:
    return (
        len(level.encode("utf-8"))
        + len(logger_name.encode("utf-8"))
        + len(message.encode("utf-8"))
        + _ROW_OVERHEAD_BYTES
    )


async def trim_db_logs(db: AsyncSession, max_bytes: int = MAX_DB_LOG_BYTES) -> None:
    total_result = await db.execute(select(func.coalesce(func.sum(AppLog.size_bytes), 0)))
    total_bytes = int(total_result.scalar_one())
    if total_bytes <= max_bytes:
        return

    excess = total_bytes - max_bytes
    rows = await db.execute(select(AppLog.id, AppLog.size_bytes).order_by(AppLog.id.asc()))

    ids_to_delete: list[int] = []
    freed = 0
    for row_id, row_size in rows:
        ids_to_delete.append(row_id)
        freed += row_size
        if freed >= excess:
            break

    if ids_to_delete:
        await db.execute(delete(AppLog).where(AppLog.id.in_(ids_to_delete)))


async def save_db_log(
    level: str,
    logger_name: str,
    message: str,
    max_bytes: int = MAX_DB_LOG_BYTES,
) -> None:
    try:
        async with async_session() as db:
            entry = AppLog(
                level=level[:20],
                logger=logger_name[:100],
                message=message,
                size_bytes=estimate_log_bytes(level, logger_name, message),
            )
            db.add(entry)
            await db.flush()
            await trim_db_logs(db, max_bytes=max_bytes)
            await db.commit()
    except Exception:
        # Never let DB logging break an API request.
        pass

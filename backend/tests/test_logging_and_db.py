import pytest
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.core.logging import MAX_DB_LOG_BYTES, estimate_log_bytes, trim_db_logs
from app.db.base_class import Base
from app.db.session import build_engine_args
from app.models.log import AppLog


def test_neon_postgres_url_strips_sslmode_and_sets_asyncpg_ssl():
    url, connect_args = build_engine_args(
        "postgresql+asyncpg://user:pass@ep-cool.aws.neon.tech/neondb"
        "?sslmode=require&channel_binding=require"
    )

    assert url == "postgresql+asyncpg://user:pass@ep-cool.aws.neon.tech/neondb"
    assert connect_args == {"ssl": "require"}


def test_sqlite_url_keeps_empty_connect_args():
    url, connect_args = build_engine_args("sqlite+aiosqlite:///./apiforge.db")

    assert url == "sqlite+aiosqlite:///./apiforge.db"
    assert connect_args == {}


def test_default_max_db_log_size_is_30mb():
    assert MAX_DB_LOG_BYTES == 30 * 1024 * 1024


@pytest.mark.anyio
async def test_trim_db_logs_caps_stored_bytes_by_deleting_oldest(tmp_path):
    db_path = tmp_path / "logs.db"
    engine = create_async_engine(f"sqlite+aiosqlite:///{db_path}")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(bind=engine, expire_on_commit=False)
    async with session_factory() as db:
        for i in range(5):
            msg = f"log entry {i}"
            db.add(
                AppLog(
                    level="INFO",
                    logger="apiforge.http",
                    message=msg,
                    size_bytes=100,
                )
            )
        await db.flush()
        await trim_db_logs(db, max_bytes=250)
        await db.commit()

        total = int(
            (await db.execute(select(func.coalesce(func.sum(AppLog.size_bytes), 0)))).scalar_one()
        )
        remaining = (await db.execute(select(AppLog.message).order_by(AppLog.id.asc()))).scalars().all()

    await engine.dispose()

    assert total == 200
    assert remaining == ["log entry 3", "log entry 4"]
    assert estimate_log_bytes("INFO", "test", "hello") > 0

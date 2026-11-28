from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.core.config import settings


def build_engine_args(database_url: str) -> tuple[str, dict]:
    parsed = urlparse(database_url)
    if not parsed.scheme.startswith("postgresql+asyncpg"):
        return database_url, {}

    query_params = dict(parse_qsl(parsed.query, keep_blank_values=True))
    sslmode = query_params.pop("sslmode", None)
    query_params.pop("channel_binding", None)

    clean_url = urlunparse(parsed._replace(query=urlencode(query_params)))
    connect_args = {"ssl": "require"} if sslmode and sslmode != "disable" else {}
    return clean_url, connect_args


database_url, connect_args = build_engine_args(settings.DATABASE_URL)
engine = create_async_engine(database_url, connect_args=connect_args, pool_pre_ping=True)
async_session = async_sessionmaker(bind=engine, expire_on_commit=False)

import pytest
from httpx import ASGITransport, AsyncClient

from app.core.config import Settings
from app.main import app


def test_postgres_connection_url_uses_asyncpg_driver():
    settings = Settings(
        DATABASE_URL="postgresql://user:password@database:5432/apiforge",
        CLOUDINARY_CLOUD_NAME="cloud",
        CLOUDINARY_API_KEY="key",
        CLOUDINARY_API_SECRET="secret",
    )

    assert settings.DATABASE_URL == (
        "postgresql+asyncpg://user:password@database:5432/apiforge"
    )


def test_cors_rejects_wildcard_origins():
    with pytest.raises(ValueError, match="explicit origins"):
        Settings(
            CORS_ORIGINS="*",
            CLOUDINARY_CLOUD_NAME="cloud",
            CLOUDINARY_API_KEY="key",
            CLOUDINARY_API_SECRET="secret",
        )


@pytest.mark.anyio
async def test_http_requests_redirect_to_https_outside_localhost():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://api.example.test",
        follow_redirects=False,
    ) as client:
        response = await client.get("/ping")

    assert response.status_code == 307
    assert response.headers["location"] == "https://api.example.test/ping"


@pytest.mark.anyio
async def test_forwarded_https_header_is_accepted_behind_proxy():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://api.example.test",
        follow_redirects=False,
    ) as client:
        response = await client.get("/ping", headers={"X-Forwarded-Proto": "https"})

    assert response.status_code == 200


@pytest.mark.anyio
async def test_local_http_is_allowed_for_development():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://127.0.0.1",
    ) as client:
        response = await client.get("/ping")

    assert response.status_code == 200


@pytest.mark.anyio
async def test_cors_preflight_allows_configured_frontend_origin():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="https://api.example.test",
    ) as client:
        response = await client.options(
            "/api/v1/users/login",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "authorization,content-type",
            },
        )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert response.headers["access-control-allow-credentials"] == "true"


@pytest.mark.anyio
@pytest.mark.parametrize(
    ("base_url", "secure_cookie"),
    [
        ("https://api.example.test", True),
        ("http://127.0.0.1", False),
    ],
)
async def test_logout_clears_refresh_cookie_with_matching_security(
    base_url,
    secure_cookie,
):
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url=base_url,
    ) as client:
        response = await client.post("/api/v1/users/logout")

    set_cookie = response.headers["set-cookie"].lower()
    assert response.status_code == 204
    assert "httponly" in set_cookie
    assert "samesite=lax" in set_cookie
    assert "path=/api/v1/users" in set_cookie
    assert ("secure" in set_cookie) is secure_cookie

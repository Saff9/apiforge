import pytest
from fastapi import HTTPException, Request

from app.services import rate_limiter


def make_request():
    return Request(
        {
            "type": "http",
            "asgi": {"version": "3.0"},
            "http_version": "1.1",
            "method": "POST",
            "scheme": "http",
            "path": "/api/v1/users/login",
            "raw_path": b"/api/v1/users/login",
            "query_string": b"",
            "headers": [],
            "client": ("127.0.0.1", 1234),
            "server": ("test", 80),
        }
    )


@pytest.mark.anyio
async def test_rate_limit_blocks_requests_after_allowed_attempts(monkeypatch):
    now = 100.0
    monkeypatch.setattr(rate_limiter, "_windows", {})
    monkeypatch.setattr(rate_limiter, "monotonic", lambda: now)
    enforce_rate_limit = rate_limiter.rate_limit(limit=2, window=60)
    request = make_request()

    await enforce_rate_limit(request)
    await enforce_rate_limit(request)

    with pytest.raises(HTTPException) as error:
        await enforce_rate_limit(request)

    assert error.value.status_code == 429
    assert error.value.headers["Retry-After"] == "60"
    assert rate_limiter._windows["/api/v1/users/login:127.0.0.1"] == (3, 160.0)


@pytest.mark.anyio
async def test_rate_limit_resets_after_window_expires(monkeypatch):
    now = 100.0
    monkeypatch.setattr(rate_limiter, "_windows", {})
    monkeypatch.setattr(rate_limiter, "monotonic", lambda: now)
    enforce_rate_limit = rate_limiter.rate_limit(limit=1, window=60)
    request = make_request()

    await enforce_rate_limit(request)
    now += 60
    await enforce_rate_limit(request)

    assert rate_limiter._windows["/api/v1/users/login:127.0.0.1"] == (1, 220.0)


def test_rate_limit_rejects_non_positive_values():
    with pytest.raises(ValueError):
        rate_limiter.rate_limit(limit=0, window=60)

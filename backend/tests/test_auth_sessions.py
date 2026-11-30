from datetime import UTC, datetime
from types import SimpleNamespace

import pytest
from fastapi import Request, Response

from app.api.v1.endpoints import users as users_endpoint
from app.schemas.user import LoginResponse, UserLogin


class UserResult:
    def __init__(self, user):
        self.user = user

    def scalar_one_or_none(self):
        return self.user


class UserSession:
    def __init__(self, user):
        self.user = user

    async def execute(self, _statement):
        return UserResult(self.user)


def make_request(scheme, hostname):
    return Request(
        {
            "type": "http",
            "asgi": {"version": "3.0"},
            "http_version": "1.1",
            "method": "POST",
            "scheme": scheme,
            "path": "/api/v1/users/login",
            "raw_path": b"/api/v1/users/login",
            "query_string": b"",
            "headers": [(b"host", hostname.encode())],
            "client": ("127.0.0.1", 1234),
            "server": (hostname, 443 if scheme == "https" else 80),
        }
    )


@pytest.mark.anyio
@pytest.mark.parametrize(
    ("scheme", "hostname", "secure_cookie"),
    [
        ("https", "api.example.test", True),
        ("http", "127.0.0.1", False),
    ],
)
async def test_login_returns_access_token_and_sets_refresh_cookie(
    monkeypatch,
    scheme,
    hostname,
    secure_cookie,
):
    user = SimpleNamespace(
        id=1,
        email="user@example.com",
        is_active=True,
        created_at=datetime.now(UTC),
        hashed_password="hashed-password",
    )
    monkeypatch.setattr(users_endpoint, "verify_password", lambda *_args: True)
    response = Response()

    result = await users_endpoint.login_user(
        UserLogin(email=user.email, password="password"),
        make_request(scheme, hostname),
        response,
        UserSession(user),
    )

    login_response = LoginResponse.model_validate(result)
    cookie = response.headers["set-cookie"].lower()

    assert login_response.user.email == user.email
    assert login_response.access_token
    assert "refresh_token" not in result
    assert "httponly" in cookie
    assert "samesite=lax" in cookie
    assert "path=/api/v1/users" in cookie
    assert ("secure" in cookie) is secure_cookie


@pytest.mark.anyio
async def test_cross_site_refresh_cookie_is_secure_and_samesite_none(monkeypatch):
    user = SimpleNamespace(
        id=1,
        email="user@example.com",
        is_active=True,
        created_at=datetime.now(UTC),
        hashed_password="hashed-password",
    )
    monkeypatch.setattr(users_endpoint.settings, "REFRESH_COOKIE_SAMESITE", "none")
    monkeypatch.setattr(users_endpoint, "verify_password", lambda *_args: True)
    response = Response()

    await users_endpoint.login_user(
        UserLogin(email=user.email, password="password"),
        make_request("https", "api.example.test"),
        response,
        UserSession(user),
    )

    cookie = response.headers["set-cookie"].lower()
    assert "samesite=none" in cookie
    assert "secure" in cookie

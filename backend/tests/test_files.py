from types import SimpleNamespace

import pytest
from httpx import ASGITransport, AsyncClient

from app.api.deps import get_current_user, get_db
from app.api.v1.endpoints import files as files_endpoint
from app.main import app


class FileResult:
    def __init__(self, file_record):
        self.file_record = file_record

    def scalar_one_or_none(self):
        return self.file_record


class FileSession:
    def __init__(self, file_record):
        self.file_record = file_record
        self.deleted = None
        self.committed = False

    async def execute(self, _statement):
        return FileResult(self.file_record)

    async def delete(self, file_record):
        self.deleted = file_record

    async def commit(self):
        self.committed = True


@pytest.mark.anyio
async def test_upload_config_reports_backend_file_size_limit(monkeypatch):
    monkeypatch.setattr(files_endpoint.settings, "MAX_FILE_SIZE", 12345)

    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="https://test",
    ) as client:
        response = await client.get("/api/v1/files/config")

    assert response.status_code == 200
    assert response.json() == {"max_file_size": 12345}


@pytest.mark.anyio
async def test_delete_file_requires_login():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="https://test",
    ) as client:
        response = await client.delete("/api/v1/files/file-123")

    assert response.status_code == 401


@pytest.mark.anyio
async def test_upload_rejects_files_over_configured_limit(monkeypatch):
    max_file_size = 1024 * 1024
    monkeypatch.setattr(files_endpoint.settings, "MAX_FILE_SIZE", max_file_size)
    monkeypatch.setattr(
        files_endpoint,
        "encrypt_file",
        lambda *_args: pytest.fail("Oversized upload must be rejected before encryption"),
    )
    db = FileSession(None)

    async def override_get_db():
        yield db

    app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=1)
    app.dependency_overrides[get_db] = override_get_db

    try:
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="https://test",
        ) as client:
            response = await client.post(
                "/api/v1/files/upload",
                files={"file": ("large.txt", b"1" * (max_file_size + 1), "text/plain")},
            )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 413
    assert response.json()["detail"] == "File too large. Maximum size is 1MB"


@pytest.mark.anyio
async def test_shared_file_view_requires_login():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="https://test",
    ) as client:
        response = await client.get("/api/v1/files/file-123")

    assert response.status_code == 401


@pytest.mark.anyio
async def test_user_cannot_delete_another_users_file(monkeypatch):
    file_record = SimpleNamespace(uploaded_by_id=2, cloudinary_public_id="private/file-123")
    db = FileSession(file_record)

    async def override_get_db():
        yield db

    def unexpected_storage_delete(_public_id):
        pytest.fail("Storage should not be touched for another user's file")

    monkeypatch.setattr(files_endpoint, "delete_file", unexpected_storage_delete)
    app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=1)
    app.dependency_overrides[get_db] = override_get_db

    try:
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="https://test",
        ) as client:
            response = await client.delete("/api/v1/files/file-123")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 404
    assert db.deleted is None
    assert not db.committed


@pytest.mark.anyio
async def test_owner_can_delete_file_from_storage_and_database(monkeypatch):
    file_record = SimpleNamespace(uploaded_by_id=1, cloudinary_public_id="private/file-123")
    db = FileSession(file_record)
    deleted_public_ids = []

    async def override_get_db():
        yield db

    monkeypatch.setattr(
        files_endpoint,
        "delete_file",
        lambda public_id: deleted_public_ids.append(public_id) or True,
    )
    app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(id=1)
    app.dependency_overrides[get_db] = override_get_db

    try:
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="https://test",
        ) as client:
            response = await client.delete("/api/v1/files/file-123")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 204
    assert deleted_public_ids == ["private/file-123"]
    assert db.deleted is file_record
    assert db.committed

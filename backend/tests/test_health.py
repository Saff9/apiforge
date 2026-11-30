import pytest
from httpx import ASGITransport, AsyncClient
from datetime import UTC, datetime
from types import SimpleNamespace

from app.api.deps import get_current_user, get_db
from app.main import app
from app.schemas.file import FileMetadata


class EmptyResult:
    def scalars(self):
        return self

    def all(self):
        return []


class EmptySession:
    async def execute(self, _statement):
        return EmptyResult()


@pytest.mark.anyio
async def test_ping():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="https://test",
    ) as client:
        response = await client.get("/ping")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Your app APIForge is running",
        "api_prefix": "/api/v1",
        "version": "0.1.0",
    }


@pytest.mark.anyio
async def test_my_files_route_is_not_captured_as_a_file_id():
    async def override_get_db():
        yield EmptySession()

    app.dependency_overrides[get_current_user] = lambda: type("UserStub", (), {"id": 1})()
    app.dependency_overrides[get_db] = override_get_db

    try:
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="https://test",
        ) as client:
            response = await client.get("/api/v1/files/my")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200
    assert response.json() == []


def test_file_metadata_maps_database_id_to_file_id():
    now = datetime.now(UTC)
    metadata = FileMetadata.model_validate(
        SimpleNamespace(
            id="file-123",
            original_filename="notes.txt",
            file_size=128,
            content_type="text/plain",
            expires_at=now,
            created_at=now,
        )
    )

    assert metadata.file_id == "file-123"

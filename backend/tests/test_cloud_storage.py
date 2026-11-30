import pytest
from cloudinary.exceptions import Error as CloudinaryError

from app.services import cloud_storage


@pytest.mark.parametrize(
    ("result", "expected"),
    [
        ("ok", True),
        ("not found", True),
        ("error", False),
    ],
)
def test_delete_file_checks_cloudinary_result(monkeypatch, result, expected):
    monkeypatch.setattr(
        cloud_storage.cloudinary.uploader,
        "destroy",
        lambda *_args, **_kwargs: {"result": result},
    )

    assert cloud_storage.delete_file("files/file-123") is expected


def test_delete_file_logs_cloudinary_errors(monkeypatch, caplog):
    def fail_delete(*_args, **_kwargs):
        raise CloudinaryError("storage unavailable")

    monkeypatch.setattr(cloud_storage.cloudinary.uploader, "destroy", fail_delete)

    assert cloud_storage.delete_file("files/file-123") is False
    assert "Could not delete Cloudinary file" in caplog.text

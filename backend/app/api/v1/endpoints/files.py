import logging
import uuid
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.core.config import settings
from app.models.file import File as FileRecord
from app.models.user import User
from app.schemas.file import FileMetadata, FileUploadConfig, FileUploadResponse
from app.services.cloud_storage import delete_file, download_encrypted_file, upload_encrypted_file
from app.services.encryption import decrypt_file, encrypt_file

router = APIRouter()
logger = logging.getLogger(__name__)


def _is_expired(expires_at: datetime) -> bool:
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=UTC)
    return datetime.now(UTC) > expires_at


async def _get_file(db: AsyncSession, file_id: str) -> FileRecord | None:
    result = await db.execute(select(FileRecord).where(FileRecord.id == file_id))
    return result.scalar_one_or_none()


@router.get("/config", response_model=FileUploadConfig)
async def get_file_upload_config():
    return FileUploadConfig(max_file_size=settings.MAX_FILE_SIZE)


@router.post("/upload", response_model=FileUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_file(
    file: UploadFile = File(),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    file_content = await file.read(settings.MAX_FILE_SIZE + 1)

    if len(file_content) > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"File too large. Maximum size is {settings.MAX_FILE_SIZE // (1024*1024)}MB",
        )

    file_id = str(uuid.uuid4())

    encrypted_content = encrypt_file(file_content, file_id)

    public_id = upload_encrypted_file(encrypted_content, file_id)

    expires_at = datetime.now(UTC) + timedelta(hours=settings.FILE_EXPIRY_HOURS)

    db_file = FileRecord(
        id=file_id,
        original_filename=file.filename or "unknown",
        file_size=len(file_content),
        content_type=file.content_type or "application/octet-stream",
        cloudinary_public_id=public_id,
        uploaded_by_id=current_user.id,
        expires_at=expires_at,
    )
    db.add(db_file)
    await db.commit()
    await db.refresh(db_file)

    return FileUploadResponse(
        file_id=file_id, download_url=f"/api/v1/files/{file_id}", expires_at=expires_at
    )


@router.get("/my", response_model=list[FileMetadata])
async def list_my_files(
    current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)
):
    now = datetime.now(UTC)
    result = await db.execute(
        select(FileRecord)
        .where(FileRecord.uploaded_by_id == current_user.id)
        .where(FileRecord.expires_at > now)
        .order_by(FileRecord.created_at.desc())
    )
    return result.scalars().all()


@router.get("/{file_id}")
async def download_file(
    file_id: str,
    _current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    file_record = await _get_file(db, file_id)
    if not file_record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    if _is_expired(file_record.expires_at):
        raise HTTPException(
            status_code=status.HTTP_410_GONE, detail="File has expired and been deleted"
        )

    encrypted_content = download_encrypted_file(file_record.cloudinary_public_id)

    try:
        decrypted_content = decrypt_file(encrypted_content, file_id)
    except Exception as exc:
        logger.exception("Failed to decrypt file %s", file_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to decrypt file"
        ) from exc

    return Response(
        content=decrypted_content,
        media_type=file_record.content_type,
        headers={"Content-Disposition": f'attachment; filename="{file_record.original_filename}"'},
    )


@router.delete("/{file_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user_file(
    file_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    file_record = await _get_file(db, file_id)
    if file_record is None or file_record.uploaded_by_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    if not delete_file(file_record.cloudinary_public_id):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not delete the file from storage. Please try again.",
        )

    await db.delete(file_record)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


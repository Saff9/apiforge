from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class FileUploadResponse(BaseModel):
    file_id: str
    download_url: str
    expires_at: datetime


class FileUploadConfig(BaseModel):
    max_file_size: int


class FileMetadata(BaseModel):
    file_id: str = Field(validation_alias="id")
    original_filename: str
    file_size: int
    content_type: str
    expires_at: datetime
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

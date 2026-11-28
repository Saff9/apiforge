import logging
import urllib.request

import cloudinary
import cloudinary.api
import cloudinary.uploader
from cloudinary.exceptions import Error as CloudinaryError

from app.core.config import settings

logger = logging.getLogger(__name__)

cloudinary.config(
    cloud_name=settings.CLOUDINARY_CLOUD_NAME,
    api_key=settings.CLOUDINARY_API_KEY,
    api_secret=settings.CLOUDINARY_API_SECRET,
    secure=True,
)

CLOUDINARY_FOLDER = "apiforge_temp_files"


def upload_encrypted_file(encrypted_bytes: bytes, file_id: str) -> str:
    public_id = f"{CLOUDINARY_FOLDER}/{file_id}"
    response = cloudinary.uploader.upload(
        encrypted_bytes, public_id=public_id, resource_type="raw", overwrite=True
    )
    return response["public_id"]


def download_encrypted_file(public_id: str) -> bytes:
    response = cloudinary.api.resource(public_id, resource_type="raw")
    with urllib.request.urlopen(response["secure_url"]) as url_response:
        return url_response.read()


def delete_file(public_id: str) -> bool:
    try:
        response = cloudinary.uploader.destroy(public_id, resource_type="raw")
    except CloudinaryError:
        logger.exception("Could not delete Cloudinary file %s.", public_id)
        return False

    return response.get("result") in {"ok", "not found"}

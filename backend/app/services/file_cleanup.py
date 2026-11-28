import asyncio
import logging
from datetime import UTC, datetime

from sqlalchemy import select

from app.db.session import async_session
from app.models.file import File
from app.services.cloud_storage import delete_file

logger = logging.getLogger(__name__)


async def cleanup_expired_files():
    logger.info("Starting expired file cleanup.")

    async with async_session() as db:
        now = datetime.now(UTC)

        result = await db.execute(select(File).where(File.expires_at < now))
        expired_files = result.scalars().all()

        if not expired_files:
            logger.info("No expired files found.")
            return

        logger.info("Found %d expired files.", len(expired_files))

        for file_record in expired_files:
            try:
                if delete_file(file_record.cloudinary_public_id):
                    logger.info("Deleted from Cloudinary: %s", file_record.cloudinary_public_id)
                else:
                    logger.warning(
                        "Failed to delete from Cloudinary: %s", file_record.cloudinary_public_id
                    )

                await db.delete(file_record)

            except Exception:
                logger.exception("Error cleaning up file %s", file_record.id)

        await db.commit()
        logger.info("Cleanup task completed.")


if __name__ == "__main__":
    asyncio.run(cleanup_expired_files())

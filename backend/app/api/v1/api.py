from fastapi import APIRouter

from app.api.v1.endpoints import files, logs, users

api_router = APIRouter()

api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(files.router, prefix="/files", tags=["files"])
api_router.include_router(logs.router, prefix="/logs", tags=["logs"])

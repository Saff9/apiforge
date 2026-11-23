from fastapi import FastAPI
from app.core.config import settings
from app.api.v1.api import api_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.APP_VERSION,
    description="Production-ready FastAPI backend foundation.",
)


app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/ping")
async def ping():
    return {
        "message": f"Your app {settings.PROJECT_NAME} is running",
        "api_prefix": settings.API_V1_STR,
        "version": settings.APP_VERSION
    }

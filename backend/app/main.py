import logging
from time import perf_counter

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse

from app.api.v1.api import api_router
from app.core.config import settings
from app.core.logging import save_db_log, setup_logging
from app.core.transport import is_https_request, is_loopback_host

setup_logging()
logger = logging.getLogger("apiforge.http")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.APP_VERSION,
    description="FastAPI backend foundation.",
)


@app.middleware("http")
async def require_https(request: Request, call_next):
    if not is_https_request(request) and not is_loopback_host(request.url.hostname):
        return RedirectResponse(
            url=str(request.url.replace(scheme="https")),
            status_code=status.HTTP_307_TEMPORARY_REDIRECT,
        )

    start = perf_counter()
    response = await call_next(request)
    elapsed_ms = (perf_counter() - start) * 1000
    message = f"{request.method} {request.url.path} -> {response.status_code} ({elapsed_ms:.1f}ms)"
    level = "ERROR" if response.status_code >= 500 else "WARNING" if response.status_code >= 400 else "INFO"

    logger.log(getattr(logging, level), message)
    await save_db_log(level, logger.name, message)
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
    expose_headers=["Content-Disposition"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/ping")
async def ping():
    return {
        "message": f"Your app {settings.PROJECT_NAME} is running",
        "api_prefix": settings.API_V1_STR,
        "version": settings.APP_VERSION,
    }

from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    PROJECT_NAME: str = "APIForge"
    API_V1_STR: str = "/api/v1"
    APP_VERSION: str = "0.1.0"

    SECRET_KEY: str = "change-this-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    REDIS_URL: str

    DATABASE_URL: str = "sqlite+aiosqlite:///./apiforge.db"

@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

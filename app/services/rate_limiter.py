import redis
from fastapi import Request, HTTPException, status
from app.core.config import settings


redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)

def rate_limit(limit: int, window: int):

    def rate_limit_dependency(request: Request):
        client_ip = request.client.host
        key = f"rate_limit:login:{client_ip}"

        current_count = redis_client.incr(key)

        if current_count == 1:
            redis_client.expire(key, window)

        if current_count > limit:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many login attempts. Please try again in {window} seconds."
            )

    return rate_limit_dependency

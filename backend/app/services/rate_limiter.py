from math import ceil
from time import monotonic

from fastapi import HTTPException, Request, status

_MAX_TRACKED_KEYS = 10_000
_windows: dict[str, tuple[int, float]] = {}


def _prune_expired(now: float) -> None:
    expired = [key for key, (_, expires_at) in _windows.items() if expires_at <= now]
    for key in expired:
        del _windows[key]


def rate_limit(limit: int, window: int):
    if limit < 1 or window < 1:
        raise ValueError("Rate limit and window must be positive integers.")

    async def enforce_rate_limit(request: Request) -> None:
        now = monotonic()
        if len(_windows) >= _MAX_TRACKED_KEYS:
            _prune_expired(now)

        client_ip = request.client.host if request.client else "unknown"
        key = f"{request.url.path}:{client_ip}"
        count, expires_at = _windows.get(key, (0, now + window))

        if expires_at <= now:
            count, expires_at = 0, now + window

        count += 1
        _windows[key] = (count, expires_at)

        if count > limit:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many attempts. Please try again later.",
                headers={"Retry-After": str(max(ceil(expires_at - now), 1))},
            )

    return enforce_rate_limit

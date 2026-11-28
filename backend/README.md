# APIForge backend

## Run locally

1. Copy `.env.example` to `.env` and set the Cloudinary credentials.
2. Run `uv sync --dev`.
3. Apply migrations with `uv run alembic upgrade head`.
4. Start the API with `uv run uvicorn app.main:app --reload`.

The API runs at `http://127.0.0.1:8000`. Open `/docs` for the API reference.
Login attempts are rate-limited in memory per process.

The frontend keeps access tokens in memory. Refresh tokens use HttpOnly,
SameSite cookies. HTTPS is required outside localhost.

Run tests with `uv run pytest`.

## Deploy on Render

Create a Python web service with `backend` as its root directory. Use:

- Build command: `pip install uv && uv sync --frozen --no-dev`
- Start command: `uv run alembic upgrade head && uv run uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/ping`

Attach a Neon PostgreSQL database and set `DATABASE_URL` to its connection
URL (e.g. `postgresql://...?sslmode=require`). PostgreSQL URLs are adapted to
the async driver automatically.
Set `SECRET_KEY`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
`CLOUDINARY_API_SECRET`. Set `CORS_ORIGINS` to the exact Netlify site origin,
such as `https://your-site.netlify.app`, and set
`REFRESH_COOKIE_SAMESITE=none` for cross-site refresh cookies.

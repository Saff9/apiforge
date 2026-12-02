# APIForge frontend

## Run locally

1. Start the backend at `http://127.0.0.1:8000`.
2. Run `npm install`, then `npm run dev`.
3. Open `http://localhost:5173`.

Vite proxies API requests to the local backend. Set `VITE_API_URL` to use a
different API; copy `.env.example` to `.env` to configure it. Access tokens stay
in memory; refresh tokens use HttpOnly cookies.

Run `npm run build` to create `dist/`.

## Deploy on Netlify

The root `netlify.toml` configures the `frontend` base directory, production
build, and SPA fallback. Set the Netlify environment variable `VITE_API_URL` to
`https://your-render-service.onrender.com/api/v1`, then redeploy. Add the exact
Netlify site origin to the backend's `CORS_ORIGINS`.

The Render API and Netlify site use separate domains, so refresh cookies need
`SameSite=None; Secure`. Some browsers restrict cross-site cookies; using
custom domains under the same registrable domain avoids that restriction.

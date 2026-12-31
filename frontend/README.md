# NihonUp Frontend (React + Vite + TypeScript + Tailwind PWA)

Mobile-first Vietnamese UI covering the 14 approved screens (`S01`–`S14`) for the initial release (introductory Kana + 5 N5 lessons + comprehensive review).

## Standard verification commands

```sh
cd frontend
npm ci
npm run lint
npm run test
npm run build
```

## Running with the live FastAPI backend (T06 integration)

1. Start the backend on port `8100` (from `backend/README.md`):
   ```sh
   cd backend
   uv sync --locked
   uv run alembic upgrade head
   uv run uvicorn app.main:app --port 8100
   ```
2. Start the frontend dev server (proxies `/api/v1` same-origin to `http://localhost:8100`; override via `VITE_BACKEND_URL`):
   ```sh
   cd frontend
   npm run dev
   ```
3. Run the offline mock preview (without backend) by setting `VITE_API_MODE=mock npm run dev`.
4. Run the live E2E integration check against `vite preview` + live FastAPI:
   ```sh
   cd frontend
   npm run test:integration
   ```

# NihonUp API v1

From the repository root, use Python 3.11+ and uv.

```sh
cd backend
uv sync --locked
source .venv/bin/activate
# For PostgreSQL, point DATABASE_URL at a dedicated local development database.
# Example for local peer authentication
# export DATABASE_URL=postgresql+psycopg:///nihonup_dev
alembic upgrade head
alembic check
pytest
ruff check .
uvicorn app.main:app --reload --port 8100
```

Without DATABASE_URL, local single-process development uses SQLite in
`nihonup-dev.db`. Use PostgreSQL for concurrent writers. Tests override the
transaction dependency with a fresh in-memory database per test. Never run
migrations against a shared or production database.

Proxy /api/v1 on the same origin. Create a session before other requests.
Missing or invalid cookies return 401. POST /session with a valid cookie
updates preferences and keeps progress. The opaque HttpOnly cookie is the
only access key. Clearing it loses access. Use HTTPS for Secure cookies.
Placement is advisory. Only passing a lesson quiz unlocks the next lesson.
Server-only curriculum and scoring fields are excluded from responses.

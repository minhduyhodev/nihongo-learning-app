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

## Learning behavior

- GET /api/v1/today defaults to the current day in Asia/Ho_Chi_Minh. The
  minutes field is the daily budget. Items use at most 15 minutes each.
  Passing a quiz marks that day's lesson and quiz done. Recalculation
  preserves unfinished lessons across absences and prioritizes failed
  material and due cards. The exam date is stored as a preference. N4/N3
  remain unavailable.
- A quiz submission must include each answer exactly once. Replaying an
  attempt ID with the same lesson and answers returns its original score.
  Reusing the ID with different data returns 409. Only a first pass at
  80% or higher adds kana, vocabulary and kanji cards. They are due
  immediately. The error notebook retains cumulative wrong counts.
- Reviews alternate lessons, oldest due first within each lesson. Again
  resets to 10 minutes. Hard keeps the previous day interval with a
  one-day minimum. Good doubles it with a two-day minimum. Easy triples it
  with a four-day minimum. The maximum interval is 365 days. A quiz or
  card rating counts toward the local-day streak.
- See [the content checklist](CONTENT_REVIEW.md) for provenance and review
  status. Dictionary search matches approved vocabulary or readings exactly.
  Content IDs are persisted in score history and review cards. Preserve
  existing IDs when editing or extending the ordered source lists.

## PostgreSQL verification

Use a dedicated local database with a name ending in `_test`. The optional
PostgreSQL run creates a random schema per test and drops that schema on
teardown. It adds a concurrent retry test. For a local server using peer
authentication, run these commands in the activated backend environment.

```sh
createdb nihonup_test
export DATABASE_URL=postgresql+psycopg:///nihonup_test
alembic upgrade head
alembic check
TEST_DATABASE_URL="$DATABASE_URL" pytest -q
ruff check .
ruff format --check .
```

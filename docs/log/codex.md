## T01 · 37141ff
- FastAPI, migration, phiên ẩn danh, schema bài học/kế hoạch/quiz và kiểm tra đầu vào.
- Trong backend chạy uv sync --locked, source .venv/bin/activate, alembic upgrade head, alembic check, pytest -q (9 đạt), ruff check . (đạt). SQLite cục bộ. Không vướng.

## T03 · c7a065a
- 6 bài Kana, 5 bài N5, ôn tổng hợp, quiz 80%, kế hoạch ngày, SRS, lỗi sai và tiến độ.
- pytest -q (13 đạt), ruff check . (đạt). Chưa có media, nội dung chờ giáo viên duyệt.

## T05 · 9015b1d
- Học bù, trộn thẻ, kiểm tra API, nguồn và checklist trong backend/CONTENT_REVIEW.md.
- pytest (SQLite 32 đạt), TEST_DATABASE_URL="$DATABASE_URL" pytest -q (PostgreSQL 16.2 riêng 33 đạt), alembic check cả hai, ruff check . và ruff format --check . đều đạt.
- PR #2 vào develop, chưa merge. Từ điển chờ duyệt, chưa có media. T06 do Anti tích hợp.

import os
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta

import pytest
from conftest import PREFERENCES
from test_study import attempt

from app.content import LESSONS
from app.main import app
from app.study import LOCAL, now

START = datetime(2027, 1, 1, 23, 55, tzinfo=LOCAL)


@pytest.fixture
def clock(student):
    def set_time(value):
        app.dependency_overrides[now] = lambda: value

    set_time(START)
    return set_time


def test_calendar_and_catch_up(student, clock):
    assert student.get("today").json()["date"] == "2027-01-01"
    student.post("quiz/attempts", json=attempt(LESSONS[0], "a", 3))
    plan = student.post("plan/recalculate", json={"date": "2027-02-01"}).json()
    review, retry = plan["items"]
    assert review["type"] == "review" and "lỗi" in review["title"]
    assert retry["type"] == "quiz" and retry["lessonId"] == LESSONS[0].id
    student.post("quiz/attempts", json=attempt(LESSONS[0], "b"))
    assert all(x["status"] == "done" for x in student.get("today").json()["items"])
    clock(START + timedelta(days=10))
    assert student.get("progress").json()["streakDays"] == 0
    for minutes in (30, 37, 45, 60):
        plan = student.post(
            "plan/recalculate", json={"date": "2027-01-11", "minutesPerDay": minutes}
        ).json()
        items = plan["items"]
        assert sum(row["minutes"] for row in items) == minutes
        assert all(0 < row["minutes"] <= 15 for row in items)
        assert items[0]["type"] == "review" and items[0]["lessonId"] == LESSONS[0].id
        assert items[1]["lessonId"] == items[2]["lessonId"] == LESSONS[1].id
        assert [row["type"] for row in items[1:3]] == ["learn", "quiz"]
        assert items[2]["status"] == "ready"
        assert all(row["status"] == "locked" for row in items[3:])
        assert student.get("today").json() == plan
    assert student.get("progress").json()["completedLessonIds"] == [LESSONS[0].id]


@pytest.mark.parametrize(
    ("rating", "delay"),
    [
        ("again", timedelta(minutes=10)),
        ("hard", timedelta(days=1)),
        ("good", timedelta(days=2)),
        ("easy", timedelta(days=4)),
    ],
)
def test_due_boundary(student, clock, rating, delay):
    student.post("quiz/attempts", json=attempt(LESSONS[0], "pass"))
    card = student.get("review/due").json()["items"][0]
    assert datetime.fromisoformat(card["dueAt"]) == START
    body = {"id": card["id"], "rating": rating}
    result = student.post("review/answer", json=body).json()
    assert datetime.fromisoformat(result["nextDueAt"]) == START + delay
    clock(START + delay - timedelta(seconds=1))
    assert student.get("progress").json()["dueReviewCount"] == 45
    clock(START + delay)
    assert student.get("progress").json()["dueReviewCount"] == 46
    second = student.post("review/answer", json=body).json()
    if rating == "again":
        assert student.get("progress").json()["streakDays"] == 2
    if rating == "good":
        assert datetime.fromisoformat(second["nextDueAt"]) == START + timedelta(days=6)


def test_session_isolation(student):
    data = attempt(LESSONS[0], "shared", 4)
    student.post("quiz/attempts", json=data)
    first_cookie = student.cookies.get("nihonup_session")
    card = student.get("review/due").json()["items"][0]
    student.cookies.clear()
    student.post("session", json=PREFERENCES)
    assert student.get("progress").json()["attemptCount"] == 0
    assert student.get("errors").json() == {"items": []}
    assert student.get("review/due").json() == {"items": []}
    assert (
        student.post(
            "review/answer", json={"id": card["id"], "rating": "good"}
        ).status_code
        == 404
    )
    assert student.get("lessons/katakana").status_code == 409
    assert (
        student.post("quiz/attempts", json=attempt(LESSONS[0], "shared", 0)).json()[
            "scorePercent"
        ]
        == 0
    )
    student.cookies.clear()
    student.cookies.set("nihonup_session", first_cookie)
    assert student.get("progress").json()["attemptCount"] == 1
    assert len(student.get("errors").json()["items"]) == 1


@pytest.mark.parametrize(
    "date", ["20270101", "2027-02-29", "2027-01-01T00:00:00", "0", 0]
)
def test_date_validation(student, date):
    assert student.get("today", params={"date": date}).status_code == 422
    assert (
        student.post("session", json=PREFERENCES | {"examDate": date}).status_code
        == 422
    )
    assert (
        student.post(
            "plan/recalculate", json={"date": date, "minutesPerDay": 60}
        ).status_code
        == 422
    )
    assert student.get("today").json()["minutes"] == 30


def test_bad_attempts_leave_no_progress(student):
    data = attempt(LESSONS[0], "bad")
    answers = data["answers"]
    for patch in [
        {"attemptId": ""},
        {"attemptId": "a\x00b"},
        {"attemptId": " "},
        {"answers": answers[:-1]},
        {"answers": answers + answers[:1]},
        {"answers": [answers[-1], *answers[1:]]},
        {"answers": [dict(answers[0], optionId="100"), *answers[1:]]},
        {"answers": [dict(answers[0], questionId="unknown"), *answers[1:]]},
        {"scorePercent": 100},
    ]:
        assert student.post("quiz/attempts", json=data | patch).status_code == 422
    assert (
        student.post("quiz/attempts", json=data | {"lessonId": "unknown"}).status_code
        == 404
    )
    assert student.get("progress").json()["attemptCount"] == 0
    assert student.get("errors").json()["items"] == []


def test_lookup_and_future_levels(student):
    assert student.get("lessons/unknown").status_code == 404
    assert student.get("lessons?level=N2").status_code == 422
    assert len(student.get("lessons?level=N5").json()["items"]) == 6
    for level in ("N4", "N3"):
        [row] = student.get(f"lessons?level={level}").json()["items"]
        assert row["locked"] and "Chưa khả dụng" in row["title"]
        assert student.get(f"lessons/{row['id']}").status_code == 409
    assert (
        student.post("review/answer", json={"id": "x", "rating": "great"}).status_code
        == 422
    )
    assert student.get("dictionary", params={"term": "  "}).status_code == 422
    assert student.get("dictionary", params={"term": "学生"}).json() == {"items": []}


if os.getenv("TEST_DATABASE_URL"):

    def test_parallel_retries(student):
        def submit(_):
            return student.post(
                "quiz/attempts", json=attempt(LESSONS[0], "same", 4)
            ).json()

        with ThreadPoolExecutor(max_workers=4) as pool:
            scores = list(pool.map(submit, range(4)))
        assert all(score == scores[0] for score in scores)
        assert student.get("progress").json()["attemptCount"] == 1
        assert student.get("progress").json()["dueReviewCount"] == 46
        assert student.get("errors").json()["items"][0]["wrongCount"] == 1


def test_mix_due_lessons_without_resetting_cards(student, clock):
    student.post("quiz/attempts", json=attempt(LESSONS[0], "first"))
    card = student.get("review/due").json()["items"][0]
    student.post("review/answer", json={"id": card["id"], "rating": "easy"})
    clock(START + timedelta(days=1))
    student.post("quiz/attempts", json=attempt(LESSONS[1], "second"))
    student.post("quiz/attempts", json=attempt(LESSONS[0], "retake"))
    items = student.get("review/due").json()["items"]
    assert len(items) == 91
    assert card["id"] not in {item["id"] for item in items}
    assert [item["lessonId"] for item in items[:4]] == ["hiragana", "katakana"] * 2

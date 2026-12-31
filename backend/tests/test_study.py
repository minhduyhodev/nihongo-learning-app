from app.content import CARDS, LESSONS


def attempt(lesson, attempt_id, correct=5):
    answers = [
        {
            "questionId": q.id,
            "optionId": q.correctId
            if index < correct
            else next(option.id for option in q.options if option.id != q.correctId),
        }
        for index, q in enumerate(lesson.questions)
    ]
    return {"lessonId": lesson.id, "attemptId": attempt_id, "answers": answers}


def test_unlock_and_retry(student):
    first, second = LESSONS[:2]
    assert student.get(f"lessons/{second.id}").status_code == 409
    assert student.get(f"lessons/{second.id}/quiz").status_code == 409
    assert (
        student.post("quiz/attempts", json=attempt(second, "future")).status_code == 409
    )
    failed = attempt(first, "fail", 3)
    response = student.post("quiz/attempts", json=failed).json()
    assert response["scorePercent"] == 60 and not response["passed"]
    assert "unlockedLessonId" not in response
    assert student.get(f"lessons/{second.id}").status_code == 409
    assert student.get("review/due").json()["items"] == []
    passed = attempt(first, "pass", 4)
    result = student.post("quiz/attempts", json=passed).json()
    assert result["scorePercent"] == 80 and result["passed"]
    assert result["unlockedLessonId"] == second.id
    assert result["correctCount"] == 4 and result["total"] == 5
    assert result["results"][-1]["explanationVi"]
    passed["answers"].reverse()
    assert student.post("quiz/attempts", json=passed).json() == result
    assert student.post("quiz/attempts", json=attempt(first, "pass")).status_code == 409
    assert student.get("progress").json()["attemptCount"] == 2
    assert [row["wrongCount"] for row in student.get("errors").json()["items"]] == [
        1,
        2,
    ]
    assert student.get(f"lessons/{second.id}").status_code == 200
    assert (
        student.post("quiz/attempts", json=attempt(first, "repeat")).status_code == 200
    )
    assert student.get("progress").json()["dueReviewCount"] == 46


def test_full_path(student):
    for index, lesson in enumerate(LESSONS):
        roadmap = student.get("lessons").json()["items"]
        assert roadmap[index]["locked"] is False
        assert all(row["completed"] for row in roadmap[:index])
        assert all(row["locked"] for row in roadmap[index + 1 :])
        detail = student.get(f"lessons/{lesson.id}").json()
        assert set(detail) == {
            "id",
            "level",
            "order",
            "title",
            "objectives",
            "sections",
        }
        assert detail["sections"] and detail["objectives"]
        quiz = student.get(f"lessons/{lesson.id}/quiz").json()
        assert len(quiz["questions"]) == 5
        assert all(set(q) == {"id", "prompt", "options"} for q in quiz["questions"])
        result = student.post("quiz/attempts", json=attempt(lesson, lesson.id)).json()
        assert result["scorePercent"] == 100
        if index + 1 < len(LESSONS):
            assert result["unlockedLessonId"] == LESSONS[index + 1].id
        else:
            assert "unlockedLessonId" not in result
    assert student.get("progress").json() == {
        "completedLessonIds": [lesson.id for lesson in LESSONS],
        "attemptCount": 12,
        "dueReviewCount": len(CARDS),
        "streakDays": 1,
        "badges": ["Bài đầu tiên", "Vững Kana", "Hoàn thành cụm 5 bài N5"],
    }


def test_due_and_rating(student):
    student.post("quiz/attempts", json=attempt(LESSONS[0], "pass"))
    cards = student.get("review/due").json()["items"]
    assert len(cards) == 46
    rating = {"id": cards[0]["id"], "rating": "again"}
    assert student.post("review/answer", json=rating).status_code == 200
    assert student.post("review/answer", json=rating).status_code == 409
    assert student.get("progress").json()["dueReviewCount"] == 45


def test_daily_plan(student):
    plan = student.get("today?date=2027-01-05").json()
    assert plan["date"] == "2027-01-05" and plan["minutes"] == 30
    assert [(x["type"], x["status"]) for x in plan["items"]] == [
        ("learn", "ready"),
        ("quiz", "ready"),
    ]
    updated = student.post(
        "plan/recalculate", json={"date": "2027-01-12", "minutesPerDay": 60}
    ).json()
    assert sum(x["minutes"] for x in updated["items"]) == 60
    assert updated["items"][-1]["status"] == "locked"
    assert student.get("today?date=2027-01-12").json() == updated

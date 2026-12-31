import pytest
from conftest import PREFERENCES

from app.learning import PLACEMENT


def test_session(client):
    assert client.get("placement").status_code == 401
    response = client.post("session", json=PREFERENCES)
    cookie = response.headers["set-cookie"]
    assert all(flag in cookie for flag in ("HttpOnly", "SameSite=lax", "Secure"))
    profile = response.json()
    assert profile == dict(
        PREFERENCES,
        learnerId=profile["learnerId"],
        examDate=None,
        timezone="Asia/Ho_Chi_Minh",
    )
    assert profile["learnerId"] not in cookie
    assert (
        client.post("session", json=dict(PREFERENCES, goal="N3")).json()["learnerId"]
        == profile["learnerId"]
    )
    client.cookies.clear()
    assert (
        client.post("session", json=PREFERENCES).json()["learnerId"]
        != profile["learnerId"]
    )


@pytest.mark.parametrize(
    "invalid",
    [
        {"minutesPerDay": 29},
        {"minutesPerDay": 61},
        {"minutesPerDay": "30"},
        {"goal": "N2"},
        {"examDate": "2027-02-29"},
        {"placement": "advanced"},
        {"learnerId": "fake"},
    ],
)
def test_invalid_profile(client, invalid):
    assert client.post("session", json=PREFERENCES | invalid).status_code == 422


def test_placement(student):
    questions = student.get("placement").json()["questions"]
    assert all(set(q) == {"id", "prompt", "options"} for q in questions)
    answers = [{"questionId": q.id, "optionId": q.correctId} for q in PLACEMENT]
    assert (
        student.post("placement", json={"answers": answers}).json()["startingLevel"]
        == "N5"
    )
    for a in answers:
        a["optionId"] = "0"
    assert (
        student.post("placement", json={"answers": answers}).json()["startingLevel"]
        == "starter"
    )
    answers[0] = answers[1]
    assert student.post("placement", json={"answers": answers}).status_code == 422

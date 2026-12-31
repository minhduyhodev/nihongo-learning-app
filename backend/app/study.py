from collections import Counter
from datetime import UTC, date, datetime, timedelta
from itertools import zip_longest
from typing import Annotated
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from .content import BY_ID, CARDS, LESSONS
from .db import Attempt, Card, Current, Database, ReviewDay
from .learning import grade, next_lesson
from .schemas import (
    AttemptInput,
    Detail,
    Dictionary,
    Due,
    DueCard,
    Errors,
    Lesson,
    LessonSummary,
    Level,
    Mistake,
    Progress,
    Quiz,
    Rating,
    Roadmap,
    Scheduled,
    Score,
)

router = APIRouter()
LOCAL = ZoneInfo("Asia/Ho_Chi_Minh")


def now() -> datetime:
    return datetime.now(LOCAL).replace(microsecond=0)


Clock = Annotated[datetime, Depends(now)]


def completed_ids(db: Session, learner_id: str) -> set[str]:
    return set(
        db.scalars(
            select(Attempt.lesson_id).where(
                Attempt.learner_id == learner_id, Attempt.passed
            )
        )
    )


def accessible(key: str, completed: set[str]) -> Lesson:
    if key in {"N4-unavailable", "N3-unavailable"}:
        raise HTTPException(409, "Cấp độ chưa có nội dung.")
    lesson = BY_ID.get(key)
    if not lesson:
        raise HTTPException(404, "Không tìm thấy bài học.")
    if key not in completed and lesson is not next_lesson(LESSONS, completed):
        raise HTTPException(409, "Hãy vượt qua quiz bài trước.")
    return lesson


@router.get("/lessons")
def roadmap(db: Database, learner: Current, level: Level | None = None) -> Roadmap:
    completed = completed_ids(db, learner.id)
    current = next_lesson(LESSONS, completed)
    items = [
        LessonSummary(
            id=x.id,
            level=x.level,
            order=x.order,
            title=x.title,
            type=x.type,
            description=x.description,
            completed=x.id in completed,
            locked=x.id not in completed and x is not current,
        )
        for x in LESSONS
        if level is None or x.level == level
    ]
    for future in ("N4", "N3"):
        if level is None or level == future:
            items.append(
                LessonSummary(
                    id=f"{future}-unavailable",
                    level=future,
                    order=1,
                    title=f"{future} · Chưa khả dụng",
                    type="lesson",
                    description="Dự kiến trong phiên bản sau.",
                    locked=True,
                    completed=False,
                )
            )
    return Roadmap(items=items)


@router.get("/lessons/{id}", response_model_exclude_none=True)
def detail(id: str, db: Database, learner: Current) -> Detail:
    return accessible(id, completed_ids(db, learner.id))


@router.get("/lessons/{id}/quiz")
def quiz(id: str, db: Database, learner: Current) -> Quiz:
    lesson = accessible(id, completed_ids(db, learner.id))
    return Quiz(questions=lesson.questions)


@router.post("/quiz/attempts", response_model_exclude_none=True)
def submit(data: AttemptInput, db: Database, learner: Current, clock: Clock) -> Score:
    previous = db.get(Attempt, (learner.id, data.attemptId))
    answers = {a.questionId: a.optionId for a in data.answers}
    if previous:
        if (
            previous.lesson_id != data.lessonId
            or len(answers) != len(data.answers)
            or previous.answers != answers
        ):
            raise HTTPException(409, "Mã lượt làm bài đã được dùng.")
        return Score.model_validate(previous.score)

    completed = completed_ids(db, learner.id)
    lesson = accessible(data.lessonId, completed)
    score = grade(lesson.questions, data.answers)
    if score.passed and lesson.id not in completed:
        following = next_lesson(LESSONS, completed | {lesson.id})
        if following:
            score.unlockedLessonId = following.id
        for section in lesson.sections:
            for item in section.items:
                if item.id in CARDS:
                    db.add(
                        Card(
                            learner_id=learner.id,
                            lesson_id=lesson.id,
                            item_id=item.id,
                            due_epoch=int(clock.timestamp()),
                        )
                    )
    db.add(
        Attempt(
            learner_id=learner.id,
            lesson_id=lesson.id,
            attempt_id=data.attemptId,
            day=clock.date(),
            passed=score.passed,
            answers=answers,
            score=score.model_dump(),
        )
    )
    return score


def due_cards(db: Session, learner_id: str, clock: datetime) -> list[Card]:
    query = select(Card).where(
        Card.learner_id == learner_id, Card.due_epoch <= int(clock.timestamp())
    )
    return list(db.scalars(query.order_by(Card.due_epoch, Card.item_id)))


@router.get("/review/due")
def review(db: Database, learner: Current, clock: Clock) -> Due:
    items = []
    # Alternate lessons while keeping the oldest card first in each group.
    groups: dict[str, list[Card]] = {}
    for card in due_cards(db, learner.id, clock):
        groups.setdefault(card.lesson_id, []).append(card)
    rounds = zip_longest(*groups.values())
    for card in (card for group in rounds for card in group if card is not None):
        word = CARDS[card.item_id]
        items.append(
            DueCard(
                id=card.item_id,
                lessonId=card.lesson_id,
                japanese=word.japanese,
                reading=word.reading,
                meaningVi=word.meaningVi,
                dueAt=datetime.fromtimestamp(card.due_epoch, UTC),
            )
        )
    return Due(items=items)


@router.post("/review/answer")
def rate(data: Rating, db: Database, learner: Current, clock: Clock) -> Scheduled:
    card = db.get(Card, (learner.id, data.id))
    if not card:
        raise HTTPException(404, "Không tìm thấy thẻ.")
    if card.due_epoch > clock.timestamp():
        raise HTTPException(409, "Thẻ chưa đến hạn.")
    days = card.interval_days
    new_interval = {
        "again": 0,
        "hard": max(1, days),
        "good": max(2, 2 * days),
        "easy": max(4, 3 * days),
    }
    card.interval_days = min(new_interval[data.rating], 365)
    delay = (
        timedelta(days=card.interval_days)
        if card.interval_days
        else timedelta(minutes=10)
    )
    card.due_epoch = int((clock + delay).timestamp())
    db.merge(ReviewDay(learner_id=learner.id, day=clock.date()))
    return Scheduled(id=data.id, nextDueAt=clock + delay)


@router.get("/errors")
def errors(db: Database, learner: Current) -> Errors:
    wrong = Counter()
    for score in db.scalars(
        select(Attempt.score).where(Attempt.learner_id == learner.id)
    ):
        wrong.update(
            result["questionId"] for result in score["results"] if not result["correct"]
        )
    return Errors(
        items=[
            Mistake(
                questionId=q.id,
                lessonId=lesson.id,
                prompt=q.prompt,
                explanationVi=q.explanationVi,
                wrongCount=wrong[q.id],
            )
            for lesson in LESSONS
            for q in lesson.questions
            if wrong[q.id]
        ]
    )


def streak(days: set[date], today: date) -> int:
    last = today if today in days else today - timedelta(days=1)
    count = 0
    while last in days:
        count += 1
        last -= timedelta(days=1)
    return count


@router.get("/progress")
def progress(db: Database, learner: Current, clock: Clock) -> Progress:
    completed = completed_ids(db, learner.id)
    attempts = list(
        db.scalars(select(Attempt.day).where(Attempt.learner_id == learner.id))
    )
    days = set(attempts) | set(
        db.scalars(select(ReviewDay.day).where(ReviewDay.learner_id == learner.id))
    )
    badges = ["Bài đầu tiên"] if completed else []
    if all(x.id in completed for x in LESSONS if x.level == "starter"):
        badges.append("Vững Kana")
    if len(completed) == len(LESSONS):
        badges.append("Hoàn thành cụm 5 bài N5")
    return Progress(
        completedLessonIds=[x.id for x in LESSONS if x.id in completed],
        attemptCount=len(attempts),
        dueReviewCount=len(due_cards(db, learner.id, clock)),
        streakDays=streak(days, clock.date()),
        badges=badges,
    )


@router.get("/dictionary")
def dictionary(
    term: Annotated[str, Query(min_length=1, max_length=100, pattern=r"\S")],
    learner: Current,
) -> Dictionary:
    return Dictionary(
        items=[
            item
            for lesson in LESSONS
            if lesson.teacherReviewed
            for section in lesson.sections
            if section.type == "vocab"
            for item in section.items
            if term.strip() in (item.japanese, item.reading)
        ]
    )

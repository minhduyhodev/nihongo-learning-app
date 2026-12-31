"""Project real passes and outstanding work into the requested local day."""

from datetime import date, datetime, time

from fastapi import APIRouter
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .content import BY_ID, LESSONS
from .db import Attempt, Current, Database, Learner
from .schemas import Activity, IsoDate, Recalculate, Today
from .study import Clock, due_cards

router = APIRouter()


def daily_plan(db: Session, day: date, learner: Learner, clock: datetime) -> Today:
    # Only a first pass moves a lesson out of the backlog. A later retake
    # neither replaces the original completion date nor re-locks a lesson.
    history = (
        select(Attempt.lesson_id, func.min(Attempt.day))
        .where(Attempt.learner_id == learner.id, Attempt.day <= day, Attempt.passed)
        .group_by(Attempt.lesson_id)
    )
    passed = dict(db.execute(history).all())
    pending = [x for x in LESSONS if x.id not in passed]
    failed = set(
        db.scalars(
            select(Attempt.lesson_id).where(
                Attempt.learner_id == learner.id, Attempt.day <= day, ~Attempt.passed
            )
        )
    )
    cutoff = (
        clock
        if day == clock.date()
        else datetime.combine(day, time(23, 59, 59), clock.tzinfo)
    )
    reviews = list(
        dict.fromkeys(
            card.lesson_id
            for card in due_cards(db, learner.id, cutoff)
            if card.lesson_id in passed
        )
    )
    items = []
    remaining = learner.minutes

    def add(key: str, kind: str, status: str, duration: int = 15, prefix: str = ""):
        nonlocal remaining
        if remaining <= 0:
            return
        length = min(duration, remaining)
        items.append(
            Activity(
                lessonId=key,
                title=prefix + BY_ID[key].title,
                type=kind,
                minutes=length,
                status=status,
            )
        )
        remaining -= length

    for lesson in LESSONS:
        if passed.get(lesson.id) == day:
            add(lesson.id, "review" if lesson.type == "review" else "learn", "done")
            add(lesson.id, "quiz", "done")

    # Reserve room for the first unfinished lesson and its quiz even after
    # many missed days. A 30-minute day with cards gets 10 + 15 + 5 minutes.
    if reviews and remaining >= 30:
        add(reviews.pop(0), "review", "ready", min(15, remaining - 20), "Ôn thẻ · ")
    for index, lesson in enumerate(pending):
        status = "ready" if index == 0 else "locked"
        if lesson.id in failed:
            add(lesson.id, "review", status, prefix="Ôn lỗi sai · ")
        else:
            add(lesson.id, "review" if lesson.type == "review" else "learn", status)
        add(lesson.id, "quiz", status)
    for key in reviews:
        add(key, "review", "ready", prefix="Ôn thẻ · ")
    return Today(date=day, minutes=learner.minutes, items=items)


@router.get("/today")
def today(
    db: Database, learner: Current, clock: Clock, date: IsoDate | None = None
) -> Today:
    return daily_plan(db, date or clock.date(), learner, clock)


@router.post("/plan/recalculate")
def recalculate(
    data: Recalculate, db: Database, learner: Current, clock: Clock
) -> Today:
    if data.minutesPerDay is not None:
        learner.minutes = data.minutesPerDay
    return daily_plan(db, data.date, learner, clock)

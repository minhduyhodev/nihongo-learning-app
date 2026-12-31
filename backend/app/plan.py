from datetime import date

from fastapi import APIRouter

from .content import LESSONS
from .db import Current, Database, Learner
from .schemas import Activity, IsoDate, Recalculate, Today
from .study import Clock, completed_ids

router = APIRouter()


def daily_plan(day: date, learner: Learner, completed: set[str]) -> Today:
    items = []
    minutes = learner.minutes
    for lesson in LESSONS:
        if lesson.id in completed:
            continue
        status = "locked" if items else "ready"
        for kind in ("review" if lesson.type == "review" else "learn", "quiz"):
            if minutes:
                items.append(
                    Activity(
                        lessonId=lesson.id,
                        title=lesson.title,
                        type=kind,
                        minutes=min(15, minutes),
                        status=status,
                    )
                )
                minutes -= items[-1].minutes
    return Today(date=day, minutes=learner.minutes, items=items)


@router.get("/today")
def today(
    db: Database, learner: Current, clock: Clock, date: IsoDate | None = None
) -> Today:
    return daily_plan(date or clock.date(), learner, completed_ids(db, learner.id))


@router.post("/plan/recalculate")
def recalculate(data: Recalculate, db: Database, learner: Current) -> Today:
    if data.minutesPerDay is not None:
        learner.minutes = data.minutesPerDay
    return daily_plan(data.date, learner, completed_ids(db, learner.id))

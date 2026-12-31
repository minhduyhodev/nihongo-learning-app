import os
from collections.abc import Iterator
from datetime import date
from hashlib import sha256
from secrets import token_urlsafe
from typing import Annotated
from uuid import uuid4

from fastapi import Cookie, Depends, HTTPException, Request
from sqlalchemy import JSON, BigInteger, ForeignKey, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./nihonup-dev.db")
engine = create_engine(DATABASE_URL)
COOKIE = "nihonup_session"


class Base(DeclarativeBase):
    pass


class Learner(Base):
    __tablename__ = "learners"

    id: Mapped[str] = mapped_column(primary_key=True, default=lambda: str(uuid4()))
    token_digest: Mapped[str] = mapped_column(unique=True)
    goal: Mapped[str]
    exam_date: Mapped[date | None]
    minutes: Mapped[int]
    placement: Mapped[str]


class Attempt(Base):
    __tablename__ = "attempts"

    learner_id: Mapped[str] = mapped_column(ForeignKey("learners.id"), primary_key=True)
    attempt_id: Mapped[str] = mapped_column(primary_key=True)
    lesson_id: Mapped[str]
    day: Mapped[date]
    passed: Mapped[bool]
    answers: Mapped[dict] = mapped_column(JSON)
    score: Mapped[dict] = mapped_column(JSON)


class Card(Base):
    __tablename__ = "cards"

    learner_id: Mapped[str] = mapped_column(ForeignKey("learners.id"), primary_key=True)
    item_id: Mapped[str] = mapped_column(primary_key=True)
    lesson_id: Mapped[str]
    due_epoch: Mapped[int] = mapped_column(BigInteger)
    interval_days: Mapped[int] = mapped_column(default=0)


class ReviewDay(Base):
    __tablename__ = "review_days"

    learner_id: Mapped[str] = mapped_column(ForeignKey("learners.id"), primary_key=True)
    day: Mapped[date] = mapped_column(primary_key=True)


def transaction() -> Iterator[Session]:
    with Session(engine) as db, db.begin():
        yield db


Database = Annotated[Session, Depends(transaction, scope="function")]


def digest(token: str) -> str:
    return sha256(token.encode()).hexdigest()


def find_learner(db: Session, token: str | None, *, lock: bool) -> Learner | None:
    if not token:
        return None
    query = select(Learner).where(Learner.token_digest == digest(token))
    # Serialize mutations per learner on PostgreSQL, including retries.
    return db.scalar(query.with_for_update() if lock else query)


def current_learner(
    request: Request,
    db: Database,
    nihonup_session: Annotated[str | None, Cookie(alias=COOKIE)] = None,
) -> Learner:
    learner = find_learner(db, nihonup_session, lock=request.method == "POST")
    if not learner:
        raise HTTPException(401, "Hãy tạo phiên học.")
    return learner


Current = Annotated[Learner, Depends(current_learner)]


def new_learner(db: Session) -> tuple[Learner, str]:
    token = token_urlsafe(32)
    learner = Learner(token_digest=digest(token))
    db.add(learner)
    return learner, token

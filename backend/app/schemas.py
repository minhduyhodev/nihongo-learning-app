"""API v1 wire types and the server-only curriculum schema."""

from datetime import date as Date
from datetime import datetime
from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
    StringConstraints,
    model_validator,
)

Level = Literal["starter", "N5", "N4", "N3"]
Minutes = Annotated[int, Field(strict=True, ge=30, le=60)]
Identifier = Annotated[
    str, StringConstraints(min_length=1, max_length=128, pattern=r"^[^\s\x00]+$")
]


def parse_date(value: object) -> Date:
    if isinstance(value, Date) and not isinstance(value, datetime):
        return value
    if isinstance(value, str) and len(value) == 10:
        parsed = Date.fromisoformat(value)
        if parsed.isoformat() == value:
            return parsed
    raise ValueError("Dùng ngày dạng YYYY-MM-DD.")


IsoDate = Annotated[Date, BeforeValidator(parse_date)]


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", str_min_length=1)


class Preferences(Model):
    goal: Literal["N5", "N4", "N3"]
    examDate: IsoDate | None = None
    minutesPerDay: Minutes
    placement: Literal["zero", "test"]


class Profile(Preferences):
    learnerId: str
    timezone: Literal["Asia/Ho_Chi_Minh"] = "Asia/Ho_Chi_Minh"


class Recalculate(Model):
    date: IsoDate
    minutesPerDay: Minutes | None = None


class Activity(Model):
    lessonId: str
    title: str
    type: Literal["learn", "review", "quiz"]
    minutes: int
    status: Literal["ready", "done", "locked"]


class Today(Model):
    date: Date
    minutes: int
    items: list[Activity]


class Option(Model):
    id: Identifier
    text: str


class Question(Model):
    id: Identifier
    prompt: str
    options: list[Option] = Field(min_length=2)


class Provenance(Model):
    source: str
    teacherReviewed: bool = False


class KeyedQuestion(Question, Provenance):
    correctId: Identifier
    explanationVi: str

    @model_validator(mode="after")
    def validate_choices(self):
        ids = {o.id for o in self.options}
        labels = {o.text.strip() for o in self.options}
        if (
            len(ids) != len(self.options)
            or len(labels) != len(self.options)
            or self.correctId not in ids
        ):
            raise ValueError("Choices must be distinct and include the keyed answer")
        return self


class Quiz(Model):
    questions: list[Question]


class Answer(Model):
    questionId: Identifier
    optionId: Identifier


class Submission(Model):
    answers: list[Answer] = Field(min_length=1, max_length=100)


class AttemptInput(Submission):
    lessonId: Identifier
    attemptId: Identifier


class Result(Model):
    questionId: str
    correct: bool
    explanationVi: str


class Score(Model):
    scorePercent: int
    correctCount: int
    total: int
    passed: bool
    results: list[Result]
    unlockedLessonId: str | None = None


class Placement(Model):
    startingLevel: Level
    recommendationVi: str


class Word(Model):
    japanese: str
    reading: str
    meaningVi: str


class Material(Word):
    id: Identifier
    exampleJa: str | None = None
    exampleVi: str | None = None
    audioUrl: str | None = None
    imageUrl: str | None = None
    videoUrl: str | None = None
    subtitles: str | None = None
    grammarPattern: str | None = None
    notesVi: str | None = None
    kanji: str | None = None
    hanViet: str | None = None
    on: str | None = None
    kun: str | None = None
    radical: str | None = None
    strokeOrder: str | None = None
    mnemonicVi: str | None = None


class Section(Model):
    id: Identifier
    type: Literal[
        "kana",
        "vocab",
        "grammar",
        "kanji",
        "dialogue",
        "listening",
        "reading",
        "speaking",
        "writing",
    ]
    title: str
    items: list[Material] = Field(min_length=1)


class Overview(Model):
    id: Identifier
    level: Level
    order: int = Field(gt=0)
    title: str


class LessonSummary(Overview):
    type: Literal["kana", "lesson", "review", "exam"]
    description: str
    locked: bool
    completed: bool


class Roadmap(Model):
    items: list[LessonSummary]


class Detail(Overview):
    objectives: list[str] = Field(min_length=1)
    sections: list[Section] = Field(min_length=1)


class Lesson(Detail, Provenance):
    type: Literal["kana", "lesson", "review"]
    description: str
    questions: list[KeyedQuestion] = Field(min_length=1)


class Progress(Model):
    completedLessonIds: list[str]
    attemptCount: int
    dueReviewCount: int
    streakDays: int
    badges: list[str]


class DueCard(Word):
    id: str
    lessonId: str
    dueAt: datetime


class Due(Model):
    items: list[DueCard]


class Rating(Model):
    id: Identifier
    rating: Literal["again", "hard", "good", "easy"]


class Scheduled(Model):
    id: str
    nextDueAt: datetime


class Mistake(Model):
    questionId: str
    lessonId: str
    prompt: str
    explanationVi: str
    wrongCount: int


class Errors(Model):
    items: list[Mistake]


class Dictionary(Model):
    items: list[Word]

from .kana import STARTER
from .n5 import N5, cumulative

LESSONS = [*STARTER, *N5, cumulative()]
BY_ID = {lesson.id: lesson for lesson in LESSONS}
CARDS = {
    item.id: item
    for lesson in LESSONS
    for section in lesson.sections
    if section.type in {"kana", "vocab", "kanji"}
    for item in section.items
}

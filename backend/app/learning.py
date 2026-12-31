from fastapi import HTTPException

from .schemas import Answer, KeyedQuestion, Lesson, Option, Result, Score

SOURCE = "NihonUp · nội dung tự soạn"


def question(
    key: str, prompt: str, choices: list[str], correct: int, explanation: str
) -> KeyedQuestion:
    return KeyedQuestion(
        id=key,
        source=SOURCE,
        prompt=prompt,
        options=[Option(id=str(i), text=text) for i, text in enumerate(choices)],
        correctId=str(correct),
        explanationVi=explanation,
    )


PLACEMENT = [
    question("p1", "Chọn cách đọc của ぬ.", ["me", "nu", "ne"], 1, "ぬ đọc là nu."),
    question("p2", "Chữ nào đọc là shi?", ["ツ", "ン", "シ"], 2, "シ đọc là shi."),
    question(
        "p3",
        "Chọn cách viết gakkō.",
        ["がっこう", "がこう", "かっこう"],
        0,
        "っ ngắt trước âm k.",
    ),
    question(
        "p4", "Chọn cách đọc của りょ.", ["riyo", "yo", "ryo"], 2, "ょ nhỏ ghép với り."
    ),
    question(
        "p5",
        "Từ nào có trường âm?",
        ["バス", "カード", "パン"],
        1,
        "ー kéo dài nguyên âm a.",
    ),
]


def grade(questions: list[KeyedQuestion], answers: list[Answer]) -> Score:
    selected = {a.questionId: a.optionId for a in answers}
    if len(answers) != len(questions) or set(selected) != {q.id for q in questions}:
        raise HTTPException(422, "Mỗi câu cần đúng một đáp án.")
    results = []
    for q in questions:
        if selected[q.id] not in {o.id for o in q.options}:
            raise HTTPException(422, "Lựa chọn không hợp lệ.")
        results.append(
            Result(
                questionId=q.id,
                correct=selected[q.id] == q.correctId,
                explanationVi=q.explanationVi,
            )
        )
    count = sum(r.correct for r in results)
    total = len(results)
    return Score(
        scorePercent=count * 100 // total,
        correctCount=count,
        total=total,
        passed=count * 100 >= 80 * total,
        results=results,
    )


def next_lesson(lessons: list[Lesson], completed: set[str]) -> Lesson | None:
    return next((lesson for lesson in lessons if lesson.id not in completed), None)

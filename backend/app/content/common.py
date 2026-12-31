from ..learning import question
from ..schemas import KeyedQuestion, Material, Section

SOURCE = "NihonUp · nội dung tự soạn · bản thử nghiệm"
TITLES = {
    "kana": "Nhận diện và phát âm",
    "vocab": "Từ vựng",
    "kanji": "Chữ Hán",
    "grammar": "Ngữ pháp",
    "dialogue": "Hội thoại",
    "reading": "Đọc hiểu",
    "listening": "Lời thoại để luyện nghe",
    "speaking": "Đọc đuổi và tự so sánh",
    "writing": "Tập viết",
}


def section(lesson: str, kind: str, rows: list[tuple]) -> Section:
    key = f"{lesson}-{kind}"
    items = [
        Material(
            id=f"{key}-{i}", japanese=ja, reading=reading, meaningVi=meaning, **extra
        )
        for i, (ja, reading, meaning, extra) in enumerate(rows, 1)
    ]
    return Section(id=key, type=kind, title=TITLES[kind], items=items)


def skills(key: str, reading: tuple, speech: tuple, writing: tuple) -> list[Section]:
    return [
        section(
            key,
            "reading",
            [(*reading, {"notesVi": "Đọc rồi tự dịch trước khi xem nghĩa."})],
        ),
        section(
            key,
            "listening",
            [
                (
                    *speech,
                    {
                        "subtitles": speech[0],
                        "notesVi": "Bản lời, chưa có tệp âm thanh.",
                    },
                )
            ],
        ),
        section(
            key,
            "speaking",
            [
                (
                    *speech,
                    {"notesVi": "Đọc thành tiếng hai lần. So sánh độ dài từng âm."},
                )
            ],
        ),
        section(
            key,
            "writing",
            [(*writing, {"notesVi": "Che chữ mẫu, viết theo nghĩa rồi đối chiếu."})],
        ),
    ]


def quiz(key: str, rows: list[tuple]) -> list[KeyedQuestion]:
    return [question(f"{key}-q{i}", *row) for i, row in enumerate(rows, 1)]

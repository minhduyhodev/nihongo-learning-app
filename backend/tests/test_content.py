from app.content import BY_ID, CARDS, LESSONS
from app.content.kana import STARTER
from app.content.n5 import N5
from app.learning import PLACEMENT
from app.main import app


def test_scope_and_stable_identifiers():
    assert len(LESSONS) == len(BY_ID) == 12
    assert len(N5) == 5 and LESSONS[-1].type == "review"
    assert [x.order for x in STARTER] == [1, 2, 3, 4, 5, 6]
    assert [x.order for x in N5] == [1, 2, 3, 4, 5]
    entities = [*LESSONS, *PLACEMENT]
    for lesson in LESSONS:
        assert lesson.source and not lesson.teacherReviewed
        assert len(lesson.questions) == 5
        entities.extend(lesson.questions)
        entities.extend(lesson.sections)
        for section in lesson.sections:
            entities.extend(section.items)
        assert {"reading", "listening", "speaking", "writing"} <= {
            s.type for s in lesson.sections
        }
    assert len(entities) == len({x.id for x in entities})
    questions = [*PLACEMENT, *(q for x in LESSONS for q in x.questions)]
    assert len(questions) == 65
    assert all(q.source and not q.teacherReviewed for q in questions)
    assert len(CARDS) == 252


def test_kana_coverage():
    rows = [
        {card.japanese: card.reading for card in lesson.sections[0].items}
        for lesson in STARTER
    ]
    assert [len(row) for row in rows] == [46, 46, 50, 66, 6, 8]
    assert rows[0]["し"] == rows[1]["シ"] == "shi"
    assert rows[2]["ぢ"] == "ji" and rows[2]["パ"] == "pa"
    assert rows[3]["ちゃ"] == rows[3]["チャ"] == "cha"
    assert rows[4]["きって"] == "kitte" and rows[5]["がっこう"] == "gakkō"


def test_n5_material():
    for lesson in N5:
        sections = {s.type: s.items for s in lesson.sections}
        assert len(sections["vocab"]) >= 5
        assert all(x.exampleJa and x.exampleVi for x in sections["vocab"])
        assert len(sections["dialogue"]) >= 2
        assert all(
            x.grammarPattern and x.notesVi and x.exampleJa for x in sections["grammar"]
        )
        for x in sections["kanji"]:
            assert (
                x.kanji
                and x.on
                and x.kun
                and x.hanViet
                and x.radical
                and x.strokeOrder
                and x.mnemonicVi
            )


def test_dictionary_filters_unapproved_entries(student, monkeypatch):
    monkeypatch.setattr(N5[0], "teacherReviewed", True)
    for term in ("学生", "がくせい"):
        assert student.get("dictionary", params={"term": term}).json() == {
            "items": [
                {
                    "japanese": "学生",
                    "reading": "がくせい",
                    "meaningVi": "Học sinh, sinh viên",
                }
            ]
        }
    assert student.get("dictionary", params={"term": "これ"}).json() == {"items": []}


def test_private_schema_fields():
    schemas = app.openapi()["components"]["schemas"]
    assert "KeyedQuestion" not in schemas and "Lesson" not in schemas
    assert set(schemas["Question"]["properties"]) == {"id", "prompt", "options"}

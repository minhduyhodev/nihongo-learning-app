"""Original Vietnamese mini-lessons. Each dialogue turn has its own reading."""

from ..learning import SOURCE
from ..schemas import Lesson
from .common import quiz, section, skills


def lesson(
    number, title, goal, words, grammar, character, dialogue, passage, questions
):
    key = f"n5-{number:02}"
    pattern, usage, mistake, sentence, reading, meaning = grammar
    kanji, sound, gloss, han, on, kun, radical, strokes, hint = character
    vocab = [
        (ja, kana, vi, {"exampleJa": ja_ex, "exampleVi": vi_ex})
        for ja, kana, vi, ja_ex, vi_ex in words
    ]
    return Lesson(
        id=key,
        level="N5",
        order=number,
        type="lesson",
        title=title,
        description=goal,
        objectives=[goal, f"Dùng mẫu {pattern} và tự viết chữ {kanji}."],
        sections=[
            section(key, "vocab", vocab),
            section(
                key,
                "grammar",
                [
                    (
                        sentence,
                        reading,
                        meaning,
                        {
                            "grammarPattern": pattern,
                            "notesVi": f"{usage} Dễ nhầm khi dịch từ tiếng Việt — {mistake}",
                            "exampleJa": sentence,
                            "exampleVi": meaning,
                        },
                    )
                ],
            ),
            section(
                key,
                "kanji",
                [
                    (
                        kanji,
                        sound,
                        gloss,
                        {
                            "kanji": kanji,
                            "hanViet": han,
                            "on": on,
                            "kun": kun,
                            "radical": radical,
                            "strokeOrder": strokes,
                            "mnemonicVi": hint,
                        },
                    )
                ],
            ),
            section(key, "dialogue", [(*line, {}) for line in dialogue]),
            *skills(key, passage, dialogue[1], (sentence, reading, meaning)),
        ],
        questions=quiz(key, questions),
        source=SOURCE,
    )


N5 = [
    lesson(
        1,
        "Lần đầu gặp bạn",
        "Chào hỏi và tự giới thiệu tên, nghề nghiệp.",
        [
            ("私", "わたし", "Tôi", "私はリンです。", "Tôi là Linh."),
            (
                "学生",
                "がくせい",
                "Học sinh, sinh viên",
                "私は学生です。",
                "Tôi là sinh viên.",
            ),
            (
                "先生",
                "せんせい",
                "Giáo viên, thầy cô",
                "田中さんは先生です。",
                "Anh Tanaka là giáo viên.",
            ),
            (
                "ベトナム人",
                "べとなむじん",
                "Người Việt Nam",
                "マイさんはベトナム人です。",
                "Mai là người Việt Nam.",
            ),
            (
                "はじめまして",
                "はじめまして",
                "Rất vui được gặp lần đầu",
                "はじめまして。ナムです。",
                "Rất vui được gặp bạn. Tôi là Nam.",
            ),
        ],
        (
            "A は B です",
            "Dùng danh từ B giới thiệu A một cách lịch sự. は ở đây đọc là わ.",
            "は đánh dấu chủ đề, đừng đặt です giữa hai danh từ như từ “là”.",
            "私は学生です。",
            "わたしはがくせいです。",
            "Tôi là sinh viên.",
        ),
        (
            "人",
            "ひと",
            "Người",
            "Nhân",
            "ジン・ニン",
            "ひと",
            "人",
            "1. Phẩy xuống trái. 2. Mác xuống phải.",
            "Hai chân của một người đang bước.",
        ),
        [
            (
                "はじめまして。マイです。",
                "はじめまして。まいです。",
                "Chào bạn. Mình là Mai.",
            ),
            (
                "はじめまして。ナムです。",
                "はじめまして。なむです。",
                "Rất vui được gặp bạn. Mình là Nam.",
            ),
        ],
        (
            "私はマイです。ベトナム人です。学生です。",
            "わたしはまいです。べとなむじんです。がくせいです。",
            "Tôi là Mai, người Việt Nam. Tôi là sinh viên.",
        ),
        [
            (
                "学生 nghĩa là gì?",
                ["Giáo viên", "Học sinh, sinh viên", "Bác sĩ"],
                1,
                "学生 chỉ người đang đi học.",
            ),
            ("私（　）学生です。", ["は", "を", "に"], 0, "は đánh dấu chủ đề 私."),
            (
                "Chọn cách đọc của 人 khi đứng riêng với nghĩa người.",
                ["にん", "じん", "ひと"],
                2,
                "人 đứng riêng trong cách dùng này đọc là ひと.",
            ),
            (
                "Khi mới gặp lần đầu, nói gì?",
                ["おやすみ", "はじめまして", "ただいま"],
                1,
                "はじめまして dùng khi lần đầu làm quen.",
            ),
            (
                "Ai là giáo viên trong 田中さんは先生です。?",
                ["Tanaka", "Mai", "Nam"],
                0,
                "田中さん là chủ đề, 先生 là giáo viên.",
            ),
        ],
    ),
    lesson(
        2,
        "Đồ vật của ai?",
        "Chỉ đồ vật ở gần và hỏi về người sở hữu.",
        [
            ("これ", "これ", "Cái này", "これは本です。", "Đây là sách."),
            ("本", "ほん", "Sách", "マイさんの本です。", "Đó là sách của Mai."),
            ("かばん", "かばん", "Cặp, túi", "私のかばんです。", "Đây là cặp của tôi."),
            ("かぎ", "かぎ", "Chìa khóa", "これはかぎです。", "Đây là chìa khóa."),
            ("だれ", "だれ", "Ai", "だれのかぎですか。", "Chìa khóa của ai vậy?"),
        ],
        (
            "A の B",
            "Đặt người sở hữu A trước đồ vật B. Thêm か cuối câu lịch sự để hỏi.",
            "“Sách của tôi” viết 私の本, tránh đảo thành 本の私.",
            "これは私の本です。",
            "これはわたしのほんです。",
            "Đây là sách của tôi.",
        ),
        (
            "本",
            "ほん",
            "Sách, gốc",
            "Bản",
            "ホン",
            "もと",
            "木",
            "1. Ngang. 2. Dọc. 3. Phẩy trái. 4. Mác phải. 5. Ngang ngắn gần gốc.",
            "Gạch dưới thân cây 木 đánh dấu gốc.",
        ),
        [
            (
                "これはだれのかぎですか。",
                "これはだれのかぎですか。",
                "Đây là chìa khóa của ai?",
            ),
            ("私のかぎです。", "わたしのかぎです。", "Chìa khóa của tôi."),
        ],
        (
            "これはナムさんのかばんです。これは私の本です。",
            "これはなむさんのかばんです。これはわたしのほんです。",
            "Đây là cặp của Nam. Đây là sách của tôi.",
        ),
        [
            (
                "Chọn “sách của tôi”.",
                ["本の私", "私の本", "私は本"],
                1,
                "Người sở hữu đứng trước の.",
            ),
            (
                "本 đọc thế nào khi chỉ sách?",
                ["き", "かぎ", "ほん"],
                2,
                "本 nghĩa là sách, đọc ほん.",
            ),
            (
                "これはだれのかばんですか。 hỏi gì?",
                ["Cặp của ai?", "Cặp màu gì?", "Cặp ở đâu?"],
                0,
                "だれの hỏi chủ sở hữu.",
            ),
            (
                "Chìa khóa là từ nào?",
                ["かばん", "かぎ", "これ"],
                1,
                "かぎ là chìa khóa, かばん là túi.",
            ),
            (
                "これは本です（　）。 Điền để tạo câu hỏi lịch sự.",
                ["の", "を", "か"],
                2,
                "か ở cuối câu đánh dấu câu hỏi.",
            ),
        ],
    ),
    lesson(
        3,
        "Hẹn giờ gặp",
        "Nói giờ và hẹn thời điểm gặp bạn.",
        [
            ("今", "いま", "Bây giờ", "今、何時ですか。", "Bây giờ là mấy giờ?"),
            ("一時", "いちじ", "Một giờ", "今、一時です。", "Bây giờ là một giờ."),
            (
                "七時",
                "しちじ",
                "Bảy giờ",
                "七時に会います。",
                "Tôi gặp bạn lúc bảy giờ.",
            ),
            (
                "何時",
                "なんじ",
                "Mấy giờ",
                "何時に会いますか。",
                "Mấy giờ mình gặp nhau?",
            ),
            ("会います", "あいます", "Gặp", "マイさんに会います。", "Tôi gặp Mai."),
        ],
        (
            "Thời điểm に Vます",
            "Dùng に sau giờ cụ thể. Vます là động từ dạng lịch sự.",
            "Đặt động từ cuối câu, tránh dịch từng từ theo thứ tự “gặp lúc bảy giờ”.",
            "七時に会います。",
            "しちじにあいます。",
            "Tôi gặp bạn lúc bảy giờ.",
        ),
        (
            "一",
            "いち",
            "Một",
            "Nhất",
            "イチ・イツ",
            "ひと・ひとつ",
            "一",
            "1. Ngang từ trái sang phải.",
            "Một nét ngang là số một.",
        ),
        [
            ("何時に会いますか。", "なんじにあいますか。", "Mấy giờ mình gặp nhau?"),
            ("一時に会います。", "いちじにあいます。", "Mình gặp lúc một giờ."),
        ],
        (
            "今、一時です。七時にマイさんに会います。",
            "いま、いちじです。しちじにまいさんにあいます。",
            "Bây giờ là một giờ. Tôi gặp Mai lúc bảy giờ.",
        ),
        [
            (
                "今 nghĩa là gì?",
                ["Ngày mai", "Hôm qua", "Bây giờ"],
                2,
                "今 là thời điểm hiện tại.",
            ),
            (
                "七時（　）会います。",
                ["に", "の", "を"],
                0,
                "に đánh dấu giờ gặp cụ thể.",
            ),
            (
                "Cách đọc thông dụng của 七時 là gì?",
                ["ななつ", "しちじ", "いちじ"],
                1,
                "Bảy giờ thường đọc しちじ.",
            ),
            ("一 có mấy nét?", ["Ba", "Hai", "Một"], 2, "一 chỉ có một nét ngang."),
            (
                "何時に会いますか。 cần câu trả lời nào?",
                ["一時に会います。", "学生です。", "私の本です。"],
                0,
                "何時 hỏi giờ, 一時 là một giờ.",
            ),
        ],
    ),
    lesson(
        4,
        "Đi học bằng gì?",
        "Nói nơi đến và phương tiện di chuyển.",
        [
            (
                "学校",
                "がっこう",
                "Trường học",
                "学校へ行きます。",
                "Tôi đi đến trường.",
            ),
            ("駅", "えき", "Nhà ga", "駅へ行きます。", "Tôi đến ga."),
            ("バス", "ばす", "Xe buýt", "バスで行きます。", "Tôi đi bằng xe buýt."),
            (
                "電車",
                "でんしゃ",
                "Tàu điện",
                "電車で行きます。",
                "Tôi đi bằng tàu điện.",
            ),
            ("行きます", "いきます", "Đi", "七時に行きます。", "Tôi đi lúc bảy giờ."),
        ],
        (
            "Phương tiện で Đích へ 行きます",
            "で chỉ phương tiện. へ chỉ hướng đi và đọc là え.",
            "Không đặt で sau nơi đến khi muốn nói đi tới đó.",
            "バスで学校へ行きます。",
            "ばすでがっこうへいきます。",
            "Tôi đi xe buýt đến trường.",
        ),
        (
            "車",
            "くるま",
            "Xe",
            "Xa",
            "シャ",
            "くるま",
            "車",
            "1. Ngang trên. 2. Dọc trái. 3. Ngang gập xuống. 4–5. Hai nét ngang trong và dưới khung. 6. Ngang dài dưới. 7. Dọc xuyên giữa.",
            "Trục dọc xuyên qua thân xe.",
        ),
        [
            ("学校へ行きますか。", "がっこうへいきますか。", "Bạn đến trường à?"),
            (
                "はい、電車で行きます。",
                "はい、でんしゃでいきます。",
                "Vâng, tôi đi bằng tàu điện.",
            ),
        ],
        (
            "七時に駅へ行きます。電車で学校へ行きます。",
            "しちじにえきへいきます。でんしゃでがっこうへいきます。",
            "Tôi đến ga lúc bảy giờ. Tôi đi tàu điện đến trường.",
        ),
        [
            (
                "バス（　）行きます。 Đi bằng xe buýt.",
                ["へ", "で", "の"],
                1,
                "で chỉ phương tiện di chuyển.",
            ),
            (
                "学校へ行きます。 へ đọc thế nào?",
                ["へ", "は", "え"],
                2,
                "Khi chỉ hướng, へ đọc là え.",
            ),
            (
                "学校 đọc thế nào?",
                ["がっこう", "がこう", "かっこ"],
                0,
                "がっこう có âm ngắt và trường âm.",
            ),
            (
                "電車 là gì?",
                ["Xe đạp", "Xe buýt", "Tàu điện"],
                2,
                "電車 là tàu chạy bằng điện.",
            ),
            (
                "駅へ行きます。 Người nói đi đâu?",
                ["Trường", "Nhà ga", "Nhà riêng"],
                1,
                "駅 là nhà ga, đứng trước へ.",
            ),
        ],
    ),
    lesson(
        5,
        "Bữa sáng của tôi",
        "Kể món ăn và thức uống trong bữa sáng.",
        [
            (
                "朝",
                "あさ",
                "Buổi sáng",
                "朝、パンを食べます。",
                "Buổi sáng tôi ăn bánh mì.",
            ),
            ("パン", "ぱん", "Bánh mì", "パンを食べます。", "Tôi ăn bánh mì."),
            ("水", "みず", "Nước", "水を飲みます。", "Tôi uống nước."),
            ("食べます", "たべます", "Ăn", "朝、食べます。", "Tôi ăn vào buổi sáng."),
            (
                "飲みます",
                "のみます",
                "Uống",
                "コーヒーを飲みます。",
                "Tôi uống cà phê.",
            ),
        ],
        (
            "N を Vます",
            "を đứng sau danh từ chỉ đối tượng của hành động và đọc là お.",
            "Đưa món ăn lên trước động từ và giữ trợ từ を.",
            "朝、パンを食べます。",
            "あさ、ぱんをたべます。",
            "Buổi sáng tôi ăn bánh mì.",
        ),
        (
            "水",
            "みず",
            "Nước",
            "Thủy",
            "スイ",
            "みず",
            "水",
            "1. Dọc móc. 2. Ngang gập phẩy trái. 3. Phẩy ngắn bên phải. 4. Mác phải.",
            "Dòng chính ở giữa và các nhánh nước hai bên.",
        ),
        [
            ("水を飲みますか。", "みずをのみますか。", "Bạn có uống nước không?"),
            ("はい、飲みます。", "はい、のみます。", "Có, tôi uống."),
        ],
        (
            "朝、七時にパンを食べます。水を飲みます。",
            "あさ、しちじにぱんをたべます。みずをのみます。",
            "Bảy giờ sáng tôi ăn bánh mì. Tôi uống nước.",
        ),
        [
            (
                "水（　）飲みます。",
                ["を", "へ", "の"],
                0,
                "水 là thứ được uống nên dùng を.",
            ),
            ("食べます là gì?", ["Gặp", "Ăn", "Đi"], 1, "食べます nghĩa là ăn."),
            (
                "水 đọc là gì khi chỉ nước uống?",
                ["すい", "みせ", "みず"],
                2,
                "Ở đây dùng cách đọc Kun みず.",
            ),
            (
                "Chọn “Tôi ăn bánh mì”.",
                ["パンを食べます。", "水を飲みます。", "パンです。"],
                0,
                "パン là bánh mì, 食べます là ăn.",
            ),
            (
                "朝、七時に水を飲みます。 Khi nào uống nước?",
                ["Một giờ", "Bảy giờ sáng", "Buổi tối"],
                1,
                "朝 là buổi sáng, 七時 là bảy giờ.",
            ),
        ],
    ),
]


def cumulative() -> Lesson:
    key = "n5-review"
    story = (
        "私は学生です。朝、パンを食べます。七時にバスで学校へ行きます。",
        "わたしはがくせいです。あさ、ぱんをたべます。しちじにばすでがっこうへいきます。",
        "Tôi là sinh viên. Buổi sáng tôi ăn bánh mì. Bảy giờ tôi đi xe buýt đến trường.",
    )
    return Lesson(
        id=key,
        level="N5",
        order=6,
        type="review",
        title="Ôn tổng hợp · Một ngày đi học",
        description="Kết hợp kiến thức từ năm bài N5.",
        objectives=["Kể lại buổi sáng của bạn và phân biệt các trợ từ."],
        sections=skills(key, story, story, story),
        questions=quiz(
            key,
            [
                ("私（　）学生です。", ["の", "は", "を"], 1, "は đánh dấu chủ đề 私."),
                (
                    "Chọn “cặp của Mai”.",
                    ["かばんのマイさん", "マイさんはかばん", "マイさんのかばん"],
                    2,
                    "Đặt người sở hữu trước の.",
                ),
                (
                    "七時にバスで学校へ行きます。 Mấy giờ đi học?",
                    ["Bảy giờ", "Một giờ", "Chưa rõ"],
                    0,
                    "七時に chỉ lúc bảy giờ.",
                ),
                (
                    "電車（　）駅へ行きます。 Đi tàu đến ga.",
                    ["に", "で", "の"],
                    1,
                    "で theo sau phương tiện 電車.",
                ),
                (
                    "朝、パンを食べます。 Người nói làm gì?",
                    ["Đi học", "Uống nước", "Ăn bánh mì"],
                    2,
                    "パン là bánh mì và 食べます là ăn.",
                ),
            ],
        ),
        source=SOURCE,
    )

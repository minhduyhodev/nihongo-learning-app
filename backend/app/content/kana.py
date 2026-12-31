"""Modern basic kana, voiced rows, glides and mora length."""

from ..learning import SOURCE
from ..schemas import Lesson
from .common import quiz, section, skills

BASIC = [
    ("あいうえお", "a i u e o"),
    ("かきくけこ", "ka ki ku ke ko"),
    ("さしすせそ", "sa shi su se so"),
    ("たちつてと", "ta chi tsu te to"),
    ("なにぬねの", "na ni nu ne no"),
    ("はひふへほ", "ha hi fu he ho"),
    ("まみむめも", "ma mi mu me mo"),
    ("やゆよ", "ya yu yo"),
    ("らりるれろ", "ra ri ru re ro"),
    ("わをん", "wa o n"),
]
VOICED = [
    ("がぎぐげご", "ga gi gu ge go"),
    ("ざじずぜぞ", "za ji zu ze zo"),
    ("だぢづでど", "da ji zu de do"),
    ("ばびぶべぼ", "ba bi bu be bo"),
    ("ぱぴぷぺぽ", "pa pi pu pe po"),
]
GLIDES = [
    ([base + letter for letter in "ゃゅょ"], f"{stem}a {stem}u {stem}o")
    for base, stem in zip(
        "きしちにひみりぎじびぴ",
        ["ky", "sh", "ch", "ny", "hy", "my", "ry", "gy", "j", "by", "py"],
        strict=True,
    )
]


def katakana(hiragana: str) -> str:
    return "".join(chr(ord(char) + 0x60) for char in hiragana)


def table(rows: list, scripts: str) -> list[tuple]:
    entries = []
    for script in scripts:
        for letters, sounds in rows:
            for char, romaji in zip(letters, sounds.split(), strict=True):
                glyph = char if script == "H" else katakana(char)
                note = {
                    "を": "Chữ wo, thường đọc o khi làm trợ từ.",
                    "ん": "Âm mũi có độ dài một nhịp.",
                    "ぢ": "Thường đọc giống じ, ví dụ はなぢ (chảy máu mũi).",
                    "づ": "Thường đọc giống ず, ví dụ つづく (tiếp tục).",
                }.get(char, f"Âm {romaji}, đọc trong một nhịp.")
                entries.append((glyph, romaji, note, {}))
    return entries


def starter(key, order, title, tip, cards, examples, questions):
    return Lesson(
        id=key,
        level="starter",
        order=order,
        type="kana",
        title=title,
        description=tip,
        objectives=[tip, "Đọc đúng nhịp và tự viết lại các ví dụ."],
        sections=[section(key, "kana", cards), *skills(key, *examples)],
        questions=quiz(key, questions),
        source=SOURCE,
    )


STARTER = [
    starter(
        "hiragana",
        1,
        "Hiragana · 46 chữ cơ bản",
        "Đọc theo hàng a, i, u, e, o. Phân biệt ぬ với め bằng vòng nhỏ ở cuối ぬ.",
        table(BASIC, "H"),
        [
            ("ねこといぬ", "neko to inu", "Mèo và chó"),
            ("おはよう", "ohayō", "Chào buổi sáng"),
            ("すし", "sushi", "Sushi"),
        ],
        [
            (
                "Chữ nào đọc là e?",
                ["え", "う", "お"],
                0,
                "え đứng thứ tư trong hàng nguyên âm.",
            ),
            ("ち đọc thế nào?", ["shi", "chi", "tsu"], 1, "ち là chi, còn つ là tsu."),
            (
                "Chọn cách viết inu.",
                ["いめ", "りぬ", "いぬ"],
                2,
                "い là i và ぬ là nu.",
            ),
            (
                "すし đọc thế nào?",
                ["sushi", "shisu", "susu"],
                0,
                "Đọc lần lượt す su, し shi.",
            ),
            (
                "Âm mũi riêng một nhịp là chữ nào?",
                ["の", "ん", "わ"],
                1,
                "ん giữ một nhịp dù không đi kèm nguyên âm.",
            ),
        ],
    ),
    starter(
        "katakana",
        2,
        "Katakana · 46 chữ cơ bản",
        "Nhận ra từ vay mượn. Khi viết シ, kéo nét dài từ dưới lên. Với ツ, kéo từ trên xuống.",
        table(BASIC, "K"),
        [
            ("パンとミルク", "pan to miruku", "Bánh mì và sữa"),
            ("ベトナム", "Betonamu", "Việt Nam"),
            ("カメラ", "kamera", "Máy ảnh"),
        ],
        [
            ("Chọn chữ ka.", ["ク", "カ", "ケ"], 1, "カ đọc là ka, ク đọc là ku."),
            ("シ đọc thế nào?", ["tsu", "so", "shi"], 2, "シ là shi, ツ là tsu."),
            (
                "Chọn cách viết kamera.",
                ["カメラ", "カヌラ", "カメル"],
                0,
                "カ ka, メ me, ラ ra.",
            ),
            (
                "ミルク đọc thế nào?",
                ["maruku", "miruku", "miruke"],
                1,
                "ミ mi, ル ru, ク ku.",
            ),
            (
                "Chữ nào tương ứng với ん?",
                ["ソ", "ノ", "ン"],
                2,
                "ン là âm mũi n trong Katakana.",
            ),
        ],
    ),
    starter(
        "dakuten",
        3,
        "Âm đục và bán đục",
        "Thêm ゛ để chuyển k, s, t, h sang hàng g, z, d, b. Dấu ゜ chuyển hàng h sang p.",
        table(VOICED, "HK"),
        [
            ("かぎとペン", "kagi to pen", "Chìa khóa và bút"),
            ("みず", "mizu", "Nước"),
            ("パパ", "papa", "Bố"),
        ],
        [
            ("か thêm ゛ thành gì?", ["が", "ぱ", "ざ"], 0, "Hàng k chuyển sang g."),
            ("Chọn chữ pa.", ["バ", "ハ", "パ"], 2, "Dấu tròn ゜ đổi ハ thành パ."),
            (
                "じ đọc thế nào?",
                ["shi", "ji", "chi"],
                1,
                "し thêm dấu đục thành じ, đọc ji.",
            ),
            (
                "Chọn cách viết mizu.",
                ["みず", "みす", "みぞ"],
                0,
                "ず đọc zu, khác với す su.",
            ),
            (
                "ペン đọc thế nào?",
                ["ben", "hen", "pen"],
                2,
                "ペ có dấu tròn nên đọc pe.",
            ),
        ],
    ),
    starter(
        "yoon",
        4,
        "Âm ghép với ya, yu, yo",
        "Ghép chữ hàng i với ゃ, ゅ, ょ nhỏ trong một nhịp. Phân biệt きゃ và きや.",
        table(GLIDES, "HK"),
        [
            ("しゃしん", "shashin", "Ảnh chụp"),
            ("おちゃ", "ocha", "Trà"),
            ("ジャム", "jamu", "Mứt"),
        ],
        [
            (
                "Chọn cách viết kyu.",
                ["きゆ", "きゅ", "くゆ"],
                1,
                "ゅ nhỏ tạo một âm ghép.",
            ),
            (
                "しゃ có mấy nhịp?",
                ["Một", "Hai", "Ba"],
                0,
                "し với ゃ nhỏ cùng chiếm một nhịp.",
            ),
            (
                "チョ đọc thế nào?",
                ["chiyo", "kyo", "cho"],
                2,
                "チ ghép với ョ nhỏ thành cho.",
            ),
            (
                "Chọn cách viết ocha.",
                ["おちや", "おちゃ", "おしゃ"],
                1,
                "ちゃ là cha, しゃ là sha.",
            ),
            (
                "ジャム đọc thế nào?",
                ["jamu", "jiyamu", "shamu"],
                0,
                "ジャ là ja có dấu đục và ャ nhỏ.",
            ),
        ],
    ),
    starter(
        "sokuon",
        5,
        "Âm ngắt · っ và ッ",
        "Giữ một nhịp trước phụ âm tiếp theo khi gặp tsu nhỏ. Không đọc thành tsu.",
        [
            (ja, ro, vi, {})
            for ja, ro, vi in [
                ("きって", "kitte", "Tem"),
                ("ざっし", "zasshi", "Tạp chí"),
                ("きっぷ", "kippu", "Vé"),
                ("がっき", "gakki", "Nhạc cụ"),
                ("カップ", "kappu", "Cốc"),
                ("バッグ", "baggu", "Túi xách"),
            ]
        ],
        [
            ("きってときっぷ", "kitte to kippu", "Tem và vé"),
            ("ざっし", "zasshi", "Tạp chí"),
            ("カップ", "kappu", "Cốc"),
        ],
        [
            (
                "Chọn từ có âm ngắt.",
                ["きて", "つき", "きって"],
                2,
                "っ nhỏ báo âm ngắt trước て.",
            ),
            ("きっぷ có mấy nhịp?", ["Hai", "Ba", "Bốn"], 1, "Tách thành き・っ・ぷ."),
            (
                "Chọn cách viết kappu.",
                ["カップ", "カプ", "カツプ"],
                0,
                "Dùng ッ nhỏ trước プ.",
            ),
            (
                "がっき đọc thế nào?",
                ["gaki", "gatsuki", "gakki"],
                2,
                "Giữ một nhịp trước k.",
            ),
            (
                "Từ nào nghĩa là tạp chí?",
                ["きって", "ざっし", "きっぷ"],
                1,
                "ざっし đọc là zasshi, nghĩa là tạp chí.",
            ),
        ],
    ),
    starter(
        "choon",
        6,
        "Trường âm · kéo dài nguyên âm",
        "Kéo dài thêm một nhịp. Chú ý ああ, いい, うう, えい hay ええ, おう hay おお và dấu ー trong Katakana.",
        [
            (ja, ro, vi, {})
            for ja, ro, vi in [
                ("おかあさん", "okāsan", "Mẹ"),
                ("おにいさん", "onīsan", "Anh trai"),
                ("くうき", "kūki", "Không khí"),
                ("せんせい", "sensei", "Giáo viên, えい thường đọc như ê kéo dài"),
                ("おねえさん", "onēsan", "Chị gái"),
                ("がっこう", "gakkō", "Trường học"),
                ("おおきい", "ōkii", "To, lớn"),
                ("コーヒー", "kōhī", "Cà phê"),
            ]
        ],
        [
            ("せんせいとがっこう", "sensei to gakkō", "Giáo viên và trường học"),
            ("おかあさん", "okāsan", "Mẹ"),
            ("コーヒー", "kōhī", "Cà phê"),
        ],
        [
            (
                "Chọn từ có âm a dài.",
                ["おかあさん", "おかし", "かさ"],
                0,
                "かあ kéo dài a trong hai nhịp.",
            ),
            (
                "コーヒー có mấy nhịp?",
                ["Hai", "Ba", "Bốn"],
                2,
                "コ・ー・ヒ・ー gồm bốn nhịp.",
            ),
            (
                "Chọn cách viết gakkō.",
                ["がっこ", "がっこう", "がこう"],
                1,
                "Có cả っ ngắt và う kéo dài âm o.",
            ),
            (
                "Dấu ー trong カード có tác dụng gì?",
                ["Ngắt âm", "Làm đục", "Kéo dài a"],
                2,
                "Nguyên âm của カ là a.",
            ),
            (
                "Từ nào có âm u dài?",
                ["くうき", "すし", "くつ"],
                0,
                "くう kéo dài u thêm một nhịp.",
            ),
        ],
    ),
]

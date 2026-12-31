import type { LessonItem } from '../types/api';

/**
 * Original introductory Kana datasets authored for NihonUp initial release.
 * Status: provisional starter materials awaiting Japanese teacher review.
 */

export const HIRAGANA_BASIC: LessonItem[] = [
  { id: 'h-a', japanese: 'あ', reading: 'a', meaningVi: 'Âm "a" (nguyên âm)', exampleJa: 'あさ', exampleVi: 'buổi sáng', strokeOrder: '3 nét: ngang → cong dọc → vòng tròn', mnemonicVi: 'Giống chữ A có thêm đường cong như quả táo.' },
  { id: 'h-i', japanese: 'い', reading: 'i', meaningVi: 'Âm "i"', exampleJa: 'いぬ', exampleVi: 'con chó', strokeOrder: '2 nét: trái dài cong → phải ngắn', mnemonicVi: 'Hai nét song song như hai chiếc đũa chữ i.' },
  { id: 'h-u', japanese: 'う', reading: 'u', meaningVi: 'Âm "ư/u" (môi thả lỏng)', exampleJa: 'うみ', exampleVi: 'biển', strokeOrder: '2 nét: phẩy trên → vòng cong dưới', mnemonicVi: 'Nét cong giống chữ U nằm nghiêng.' },
  { id: 'h-e', japanese: 'え', reading: 'e', meaningVi: 'Âm "ê/e"', exampleJa: 'えき', exampleVi: 'nhà ga', strokeOrder: '2 nét: phẩy trên → zic-zac dưới', mnemonicVi: 'Giống chú chim đang sải cánh bay êm (e).' },
  { id: 'h-o', japanese: 'お', reading: 'o', meaningVi: 'Âm "ô/o"', exampleJa: 'おちゃ', exampleVi: 'trà', strokeOrder: '3 nét: ngang → dọc vòng → chấm phải', mnemonicVi: 'Có vòng tròn giống chữ O và dấu chấm bên cạnh.' },

  { id: 'h-ka', japanese: 'か', reading: 'ka', meaningVi: 'Âm "ka"', exampleJa: 'かさ', exampleVi: 'cái ô', strokeOrder: '3 nét: ngang móc → chéo → phẩy phải', mnemonicVi: 'Giống lưỡi dao cắt (ka) có thêm dấu phẩy.' },
  { id: 'h-ki', japanese: 'き', reading: 'ki', meaningVi: 'Âm "ki"', exampleJa: 'き', exampleVi: 'cái cây', strokeOrder: '4 nét: hai ngang → chéo → vòng dưới', mnemonicVi: 'Giống chiếc chìa khóa (key = ki).' },
  { id: 'h-ku', japanese: 'く', reading: 'ku', meaningVi: 'Âm "ku"', exampleJa: 'くつ', exampleVi: 'giày', strokeOrder: '1 nét: gập góc sang trái', mnemonicVi: 'Mỏ chim cu (ku) đang há ra.' },
  { id: 'h-ke', japanese: 'け', reading: 'ke', meaningVi: 'Âm "ke"', exampleJa: 'けさ', exampleVi: 'sáng nay', strokeOrder: '3 nét: dọc trái → ngang → dọc cong phải', mnemonicVi: 'Giống chiếc kệ (ke) gỗ có hai chân.' },
  { id: 'h-ko', japanese: 'こ', reading: 'ko', meaningVi: 'Âm "ko"', exampleJa: 'こども', exampleVi: 'trẻ em', strokeOrder: '2 nét: cong trên → cong dưới', mnemonicVi: 'Hai con cá nhỏ bơi song song (ko).' },

  { id: 'h-sa', japanese: 'さ', reading: 'sa', meaningVi: 'Âm "sa"', exampleJa: 'さかな', exampleVi: 'con cá', strokeOrder: '3 nét: ngang → chéo → vòng dưới', mnemonicVi: 'Giống chữ き nhưng bớt một nét ngang.' },
  { id: 'h-shi', japanese: 'し', reading: 'shi', meaningVi: 'Âm "shi" (nhẹ hơn xi)', exampleJa: 'しろ', exampleVi: 'màu trắng', strokeOrder: '1 nét: thẳng xuống rồi móc lên phải', mnemonicVi: 'Chiếc móc câu cá uốn cong mềm (shi).' },
  { id: 'h-su', japanese: 'す', reading: 'su', meaningVi: 'Âm "su"', exampleJa: 'すし', exampleVi: 'sushi', strokeOrder: '2 nét: ngang → dọc vòng tròn xuống', mnemonicVi: 'Giọt sương rơi tạo vòng xoáy (su).' },
  { id: 'h-se', japanese: 'せ', reading: 'se', meaningVi: 'Âm "se"', exampleJa: 'せんせい', exampleVi: 'giáo viên', strokeOrder: '3 nét: ngang → dọc phải → móc trái', mnemonicVi: 'Hai người ngồi trên ghế trò chuyện (se).' },
  { id: 'h-so', japanese: 'そ', reading: 'so', meaningVi: 'Âm "so"', exampleJa: 'そら', exampleVi: 'bầu trời', strokeOrder: '1 nét: zic-zac nối liền chữ C', mnemonicVi: 'Đường chỉ khâu zic-zac (sew = so).' },

  { id: 'h-ta', japanese: 'た', reading: 'ta', meaningVi: 'Âm "ta"', exampleJa: 'たべる', exampleVi: 'ăn', strokeOrder: '4 nét: ngang → chéo → chữ こ bên phải', mnemonicVi: 'Trông như chữ "t" và chữ "a" đứng cạnh nhau.' },
  { id: 'h-chi', japanese: 'ち', reading: 'chi', meaningVi: 'Âm "chi"', exampleJa: 'ちず', exampleVi: 'bản đồ', strokeOrder: '2 nét: ngang → móc số 5', mnemonicVi: 'Giống số 5 (chín/chi) có gạch ngang đầu.' },
  { id: 'h-tsu', japanese: 'つ', reading: 'tsu', meaningVi: 'Âm "tsu"', exampleJa: 'つき', exampleVi: 'mặt trăng', strokeOrder: '1 nét: vòng cong như làn sóng', mnemonicVi: 'Ngọn sóng thần (tsunami) cuộn tròn.' },
  { id: 'h-te', japanese: 'て', reading: 'te', meaningVi: 'Âm "te"', exampleJa: 'て', exampleVi: 'bàn tay', strokeOrder: '1 nét: ngang rồi vòng cung xuống', mnemonicVi: 'Bàn tay (te) đưa ra đỡ đồ vật.' },
  { id: 'h-to', japanese: 'と', reading: 'to', meaningVi: 'Âm "to"', exampleJa: 'とけい', exampleVi: 'đồng hồ', strokeOrder: '2 nét: chéo ngắn → cong chữ C', mnemonicVi: 'Ngón chân cái (toe = to) có gai nhỏ.' },

  { id: 'h-na', japanese: 'な', reading: 'na', meaningVi: 'Âm "na"', exampleJa: 'なまえ', exampleVi: 'tên', strokeOrder: '4 nét: dấu thập + chấm + nút thắt', mnemonicVi: 'Nút thắt (knot = na) bên cạnh dấu cộng.' },
  { id: 'h-ni', japanese: 'に', reading: 'ni', meaningVi: 'Âm "ni"', exampleJa: 'にほん', exampleVi: 'Nhật Bản', strokeOrder: '3 nét: dọc trái + chữ こ phải', mnemonicVi: 'Đầu gối (knee = ni) gồm ống chân và khớp.' },
  { id: 'h-nu', japanese: 'ぬ', reading: 'nu', meaningVi: 'Âm "nu"', exampleJa: 'ぬの', exampleVi: 'vải', strokeOrder: '2 nét: chéo cong → xoắn có nút đuôi', mnemonicVi: 'Sợi mì (noodle = nu) cuốn vòng có nút.' },
  { id: 'h-ne', japanese: 'ね', reading: 'ne', meaningVi: 'Âm "ne"', exampleJa: 'ねこ', exampleVi: 'con mèo', strokeOrder: '2 nét: dọc → zic-zac có nút đuôi', mnemonicVi: 'Chú mèo (neko) cuộn đuôi bên cột gỗ.' },
  { id: 'h-no', japanese: 'の', reading: 'no', meaningVi: 'Âm "no"', exampleJa: 'のむ', exampleVi: 'uống', strokeOrder: '1 nét: chéo xuống vòng lên tròn', mnemonicVi: 'Biển báo cấm (No) vẽ bằng một nét.' },

  { id: 'h-ha', japanese: 'は', reading: 'ha', meaningVi: 'Âm "ha" (trợ từ đọc "wa")', exampleJa: 'はな', exampleVi: 'hoa', strokeOrder: '3 nét: dọc trái → ngang → dọc nút', mnemonicVi: 'Trông như chữ H có thêm chữ a nhỏ.' },
  { id: 'h-hi', japanese: 'ひ', reading: 'hi', meaningVi: 'Âm "hi"', exampleJa: 'ひと', exampleVi: 'người', strokeOrder: '1 nét: vòng cười mở rộng', mnemonicVi: 'Nụ cười tươi "hihi" mở rộng.' },
  { id: 'h-fu', japanese: 'ふ', reading: 'fu', meaningVi: 'Âm "fu/hu" (thổi nhẹ hai môi)', exampleJa: 'ふゆ', exampleVi: 'mùa đông', strokeOrder: '4 nét: chấm trên → cong giữa → hai chấm hai bên', mnemonicVi: 'Dáng núi Phú Sĩ (Fuji) vững chãi.' },
  { id: 'h-he', japanese: 'へ', reading: 'he', meaningVi: 'Âm "he" (trợ từ đọc "e")', exampleJa: 'へや', exampleVi: 'căn phòng', strokeOrder: '1 nét: mái nhà lệch phải', mnemonicVi: 'Mái nhà hoặc đỉnh đồi thoai thoải.' },
  { id: 'h-ho', japanese: 'ほ', reading: 'ho', meaningVi: 'Âm "ho"', exampleJa: 'ほん', exampleVi: 'quyển sách', strokeOrder: '4 nét: dọc trái → hai ngang → dọc nút', mnemonicVi: 'Giống chữ は nhưng thêm một gạch ngang trên.' },

  { id: 'h-ma', japanese: 'ま', reading: 'ma', meaningVi: 'Âm "ma"', exampleJa: 'まど', exampleVi: 'cửa sổ', strokeOrder: '3 nét: hai ngang → dọc nút giữa', mnemonicVi: 'Cột buồm (mast = ma) có hai thanh ngang.' },
  { id: 'h-mi', japanese: 'み', reading: 'mi', meaningVi: 'Âm "mi"', exampleJa: 'みず', exampleVi: 'nước', strokeOrder: '2 nét: số 2 móc → nét cắt phải', mnemonicVi: 'Giống số 21 vẽ mềm mại.' },
  { id: 'h-mu', japanese: 'む', reading: 'mu', meaningVi: 'Âm "mu"', exampleJa: 'むら', exampleVi: 'ngôi làng', strokeOrder: '3 nét: ngang → móc vòng → chấm phải', mnemonicVi: 'Chú bò kêu "muuu" có chiếc sừng nhỏ.' },
  { id: 'h-me', japanese: 'め', reading: 'me', meaningVi: 'Âm "me"', exampleJa: 'め', exampleVi: 'đôi mắt', strokeOrder: '2 nét: chéo → vòng lớn (không nút đuôi)', mnemonicVi: 'Giống ぬ nhưng không có nút thắt ở đuôi.' },
  { id: 'h-mo', japanese: 'も', reading: 'mo', meaningVi: 'Âm "mo"', exampleJa: 'もり', exampleVi: 'khu rừng', strokeOrder: '3 nét: móc dọc → hai nét ngang', mnemonicVi: 'Chiếc móc câu có thêm mồi (more = mo).' },

  { id: 'h-ya', japanese: 'や', reading: 'ya', meaningVi: 'Âm "ya"', exampleJa: 'やま', exampleVi: 'ngọn núi', strokeOrder: '3 nét: cong ngang → chấm → chéo dọc', mnemonicVi: 'Cánh buồm (yacht = ya) đón gió.' },
  { id: 'h-yu', japanese: 'ゆ', reading: 'yu', meaningVi: 'Âm "yu"', exampleJa: 'ゆき', exampleVi: 'tuyết', strokeOrder: '2 nét: dọc vòng tròn → nét cắt dọc', mnemonicVi: 'Chú cá nhỏ đang bơi ngang.' },
  { id: 'h-yo', japanese: 'よ', reading: 'yo', meaningVi: 'Âm "yo"', exampleJa: 'よる', exampleVi: 'buổi tối', strokeOrder: '2 nét: ngang ngắn → dọc nút', mnemonicVi: 'Con quay yoyo đang treo trên dây.' },

  { id: 'h-ra', japanese: 'ら', reading: 'ra', meaningVi: 'Âm "ra"', exampleJa: 'らいねん', exampleVi: 'năm sau', strokeOrder: '2 nét: chấm trên → móc số 5', mnemonicVi: 'Chú thỏ (rabbit = ra) ngồi cụp tai.' },
  { id: 'h-ri', japanese: 'り', reading: 'ri', meaningVi: 'Âm "ri"', exampleJa: 'りんご', exampleVi: 'quả táo', strokeOrder: '2 nét: ngắn trái → dài cong phải', mnemonicVi: 'Hai nhánh sậy mọc bên sông (river = ri).' },
  { id: 'h-ru', japanese: 'る', reading: 'ru', meaningVi: 'Âm "ru"', exampleJa: 'るす', exampleVi: 'vắng nhà', strokeOrder: '1 nét: số 3 có vòng nút cuối', mnemonicVi: 'Giống số 3 có viên ngọc (ruby = ru) ở chân.' },
  { id: 'h-re', japanese: 'れ', reading: 're', meaningVi: 'Âm "re"', exampleJa: 'れい', exampleVi: 'ví dụ / số 0', strokeOrder: '2 nét: dọc → zic-zac hất lên', mnemonicVi: 'Giống ね nhưng đuôi hất ra ngoài.' },
  { id: 'h-ro', japanese: 'ろ', reading: 'ro', meaningVi: 'Âm "ro"', exampleJa: 'ろく', exampleVi: 'số 6', strokeOrder: '1 nét: số 3 không có vòng nút', mnemonicVi: 'Giống る nhưng bị mất viên ngọc ở cuối.' },

  { id: 'h-wa', japanese: 'わ', reading: 'wa', meaningVi: 'Âm "wa"', exampleJa: 'わたし', exampleVi: 'tôi', strokeOrder: '2 nét: dọc → vòng tròn rộng sang phải', mnemonicVi: 'Giống ね và れ nhưng đuôi cong tròn vào trong.' },
  { id: 'h-wo', japanese: 'を', reading: 'o (wo)', meaningVi: 'Trợ từ tân ngữ "o"', exampleJa: 'みずをのむ', exampleVi: 'uống nước', strokeOrder: '3 nét: ngang → móc → vòng chữ C', mnemonicVi: 'Chủ yếu dùng làm trợ từ nối tân ngữ với động từ.' },
  { id: 'h-n', japanese: 'ん', reading: 'n', meaningVi: 'Âm mũi "n"', exampleJa: 'にほん', exampleVi: 'Nhật Bản', strokeOrder: '1 nét: chéo xuống vòng lên như chữ h', mnemonicVi: 'Trông như chữ "n" viết tay nghiêng.' },
];

export const KATAKANA_BASIC: LessonItem[] = [
  { id: 'k-a', japanese: 'ア', reading: 'a', meaningVi: 'Katakana "a"', exampleJa: 'アイス', exampleVi: 'kem', strokeOrder: '2 nét: ngang phẩy → cong xuống', mnemonicVi: 'Lưỡi rìu (axe = a) gọn gàng.' },
  { id: 'k-i', japanese: 'イ', reading: 'i', meaningVi: 'Katakana "i"', exampleJa: 'インク', exampleVi: 'mực in', strokeOrder: '2 nét: chéo trái → dọc giữa', mnemonicVi: 'Giá vẽ tranh đứng thẳng.' },
  { id: 'k-u', japanese: 'ウ', reading: 'u', meaningVi: 'Katakana "u"', exampleJa: 'ウイスキー', exampleVi: 'rượu whisky', strokeOrder: '3 nét: dọc trên → dọc trái → ngang móc', mnemonicVi: 'Chiếc mũ cứng góc cạnh hơn chữ う.' },
  { id: 'k-e', japanese: 'エ', reading: 'e', meaningVi: 'Katakana "e"', exampleJa: 'エレベーター', exampleVi: 'thang máy', strokeOrder: '3 nét: ngang trên → dọc giữa → ngang dưới', mnemonicVi: 'Cửa thang máy (elevator = e) chữ I in hoa.' },
  { id: 'k-o', japanese: 'オ', reading: 'o', meaningVi: 'Katakana "o"', exampleJa: 'オレンジ', exampleVi: 'quả cam', strokeOrder: '3 nét: ngang → dọc móc → chéo trái', mnemonicVi: 'Ca sĩ opera đang dang tay.' },

  { id: 'k-ka', japanese: 'カ', reading: 'ka', meaningVi: 'Katakana "ka"', exampleJa: 'カメラ', exampleVi: 'máy ảnh', strokeOrder: '2 nét: ngang móc → chéo', mnemonicVi: 'Giống Hiragana か nhưng sắc nét, không dấu phẩy.' },
  { id: 'k-ki', japanese: 'キ', reading: 'ki', meaningVi: 'Katakana "ki"', exampleJa: 'キロ', exampleVi: 'ki-lô', strokeOrder: '3 nét: hai ngang → chéo dọc', mnemonicVi: 'Phần trên của Hiragana き.' },
  { id: 'k-ku', japanese: 'ク', reading: 'ku', meaningVi: 'Katakana "ku"', exampleJa: 'クラス', exampleVi: 'lớp học', strokeOrder: '2 nét: phẩy trái → ngang phẩy dài', mnemonicVi: 'Giống chiếc cúp có tay cầm.' },
  { id: 'k-ke', japanese: 'ケ', reading: 'ke', meaningVi: 'Katakana "ke"', exampleJa: 'ケーキ', exampleVi: 'bánh ngọt', strokeOrder: '3 nét: phẩy → ngang → phẩy giữa', mnemonicVi: 'Trông như chữ K nghiêng.' },
  { id: 'k-ko', japanese: 'コ', reading: 'ko', meaningVi: 'Katakana "ko"', exampleJa: 'コーヒー', exampleVi: 'cà phê', strokeOrder: '2 nét: ngang dọc → ngang dưới', mnemonicVi: 'Hai góc vuông (corner = ko).' },

  { id: 'k-sa', japanese: 'サ', reading: 'sa', meaningVi: 'Katakana "sa"', exampleJa: 'サラダ', exampleVi: 'xà lách', strokeOrder: '3 nét: ngang → dọc ngắn → dọc cong', mnemonicVi: 'Cánh cổng rào góc cạnh.' },
  { id: 'k-shi', japanese: 'シ', reading: 'shi', meaningVi: 'Katakana "shi"', exampleJa: 'シャツ', exampleVi: 'áo sơ mi', strokeOrder: '3 nét: 2 chấm ngang → hất từ dưới lên', mnemonicVi: 'Hai chấm xếp dọc, nét cuối hất từ dưới lên (khác ツ).' },
  { id: 'k-su', japanese: 'ス', reading: 'su', meaningVi: 'Katakana "su"', exampleJa: 'スポーツ', exampleVi: 'thể thao', strokeOrder: '2 nét: ngang phẩy → chéo phải', mnemonicVi: 'Người trượt tuyết (ski/su) lao xuống dốc.' },
  { id: 'k-se', japanese: 'セ', reading: 'se', meaningVi: 'Katakana "se"', exampleJa: 'セーター', exampleVi: 'áo len', strokeOrder: '2 nét: ngang móc → dọc ngang', mnemonicVi: 'Phiên bản góc cạnh của せ.' },
  { id: 'k-so', japanese: 'ソ', reading: 'so', meaningVi: 'Katakana "so"', exampleJa: 'ソファ', exampleVi: 'ghế sofa', strokeOrder: '2 nét: chấm trên → phẩy từ trên xuống', mnemonicVi: 'Một chấm trên + nét kéo từ trên xuống (khác ン).' },

  { id: 'k-ta', japanese: 'タ', reading: 'ta', meaningVi: 'Katakana "ta"', exampleJa: 'タクシー', exampleVi: 'xe taxi', strokeOrder: '3 nét: phẩy → ngang phẩy → chấm giữa', mnemonicVi: 'Giống ク thêm một chấm nhỏ ở giữa.' },
  { id: 'k-chi', japanese: 'チ', reading: 'chi', meaningVi: 'Katakana "chi"', exampleJa: 'チーズ', exampleVi: 'phô mai', strokeOrder: '3 nét: phẩy trên → ngang → dọc cong', mnemonicVi: 'Đội cổ vũ (cheer = chi) giơ tay.' },
  { id: 'k-tsu', japanese: 'ツ', reading: 'tsu', meaningVi: 'Katakana "tsu"', exampleJa: 'ツアー', exampleVi: 'chuyến du lịch', strokeOrder: '3 nét: 2 chấm ngang hàng → phẩy từ trên xuống', mnemonicVi: 'Hai chấm nằm ngang, nét dài kéo từ trên xuống (khác シ).' },
  { id: 'k-te', japanese: 'テ', reading: 'te', meaningVi: 'Katakana "te"', exampleJa: 'テスト', exampleVi: 'bài kiểm tra', strokeOrder: '3 nét: ngang ngắn → ngang dài → dọc cong', mnemonicVi: 'Cột điện báo (telephone = te).' },
  { id: 'k-to', japanese: 'ト', reading: 'to', meaningVi: 'Katakana "to"', exampleJa: 'トマト', exampleVi: 'cà chua', strokeOrder: '2 nét: dọc thẳng → chéo phải', mnemonicVi: 'Cột gỗ (totem = to) có nhánh nhỏ.' },

  { id: 'k-na', japanese: 'ナ', reading: 'na', meaningVi: 'Katakana "na"', exampleJa: 'ナイフ', exampleVi: 'con dao', strokeOrder: '2 nét: ngang → dọc cong trái', mnemonicVi: 'Hình dấu cộng hơi cong chân.' },
  { id: 'k-ni', japanese: 'ニ', reading: 'ni', meaningVi: 'Katakana "ni"', exampleJa: 'ニュース', exampleVi: 'tin tức', strokeOrder: '2 nét: ngang ngắn trên → ngang dài dưới', mnemonicVi: 'Giống chữ Hán Nhị (二 = 2 = ni).' },
  { id: 'k-nu', japanese: 'ヌ', reading: 'nu', meaningVi: 'Katakana "nu"', exampleJa: 'ヌードル', exampleVi: 'mì ăn liền', strokeOrder: '2 nét: ngang phẩy → chéo cắt ngang', mnemonicVi: 'Đôi đũa gắp sợi mì cắt chéo.' },
  { id: 'k-ne', japanese: 'ネ', reading: 'ne', meaningVi: 'Katakana "ne"', exampleJa: 'ネクタイ', exampleVi: 'cà vạt', strokeOrder: '4 nét: chấm → ngang phẩy → dọc → chấm', mnemonicVi: 'Tổ chim (nest = ne) trên cành.' },
  { id: 'k-no', japanese: 'ノ', reading: 'no', meaningVi: 'Katakana "no"', exampleJa: 'ノート', exampleVi: 'quyển vở', strokeOrder: '1 nét: phẩy cong xuống trái', mnemonicVi: 'Nét gạch chéo trong biển báo No.' },

  { id: 'k-ha', japanese: 'ハ', reading: 'ha', meaningVi: 'Katakana "ha"', exampleJa: 'ハンバーガー', exampleVi: 'bánh burger', strokeOrder: '2 nét: phẩy trái → chéo phải', mnemonicVi: 'Giống chữ Hán Bát (八), đọc "ha".' },
  { id: 'k-hi', japanese: 'ヒ', reading: 'hi', meaningVi: 'Katakana "hi"', exampleJa: 'ヒント', exampleVi: 'gợi ý', strokeOrder: '2 nét: ngang ngắn → dọc cong phải', mnemonicVi: 'Chiếc gót giày (heel = hi).' },
  { id: 'k-fu', japanese: 'フ', reading: 'fu', meaningVi: 'Katakana "fu"', exampleJa: 'フォーク', exampleVi: 'cái nĩa', strokeOrder: '1 nét: ngang rồi phẩy chéo xuống', mnemonicVi: 'Mái hiên nhà đơn giản.' },
  { id: 'k-he', japanese: 'ヘ', reading: 'he', meaningVi: 'Katakana "he"', exampleJa: 'ヘルメット', exampleVi: 'mũ bảo hiểm', strokeOrder: '1 nét: nét gập góc như Hiragana へ', mnemonicVi: 'Gần giống hệt Hiragana へ!' },
  { id: 'k-ho', japanese: 'ホ', reading: 'ho', meaningVi: 'Katakana "ho"', exampleJa: 'ホテル', exampleVi: 'khách sạn', strokeOrder: '4 nét: ngang → dọc móc → hai chấm hai bên', mnemonicVi: 'Cây thánh giá có hai cánh nhỏ.' },

  { id: 'k-ma', japanese: 'マ', reading: 'ma', meaningVi: 'Katakana "ma"', exampleJa: 'マップ', exampleVi: 'bản đồ', strokeOrder: '2 nét: ngang phẩy → chấm dưới', mnemonicVi: 'Giống mũi tên gập góc.' },
  { id: 'k-mi', japanese: 'ミ', reading: 'mi', meaningVi: 'Katakana "mi"', exampleJa: 'ミルク', exampleVi: 'sữa', strokeOrder: '3 nét: ba nét chéo song song', mnemonicVi: 'Ba vệt ria mèo (mi).' },
  { id: 'k-mu', japanese: 'ム', reading: 'mu', meaningVi: 'Katakana "mu"', exampleJa: 'ムード', exampleVi: 'tâm trạng', strokeOrder: '2 nét: chéo ngang → chấm phải', mnemonicVi: 'Hình tam giác khuyết góc trên.' },
  { id: 'k-me', japanese: 'メ', reading: 'me', meaningVi: 'Katakana "me"', exampleJa: 'メニュー', exampleVi: 'thực đơn', strokeOrder: '2 nét: phẩy dài → chéo ngắn cắt qua', mnemonicVi: 'Dấu nhân nhỏ như vết sẹo.' },
  { id: 'k-mo', japanese: 'モ', reading: 'mo', meaningVi: 'Katakana "mo"', exampleJa: 'モデル', exampleVi: 'người mẫu', strokeOrder: '3 nét: hai ngang → dọc gập phải', mnemonicVi: 'Giống Hiragana も nhưng góc vuông.' },

  { id: 'k-ya', japanese: 'ヤ', reading: 'ya', meaningVi: 'Katakana "ya"', exampleJa: 'ヤング', exampleVi: 'trẻ trung', strokeOrder: '2 nét: ngang móc → chéo dài', mnemonicVi: 'Giống Hiragana や giản lược.' },
  { id: 'k-yu', japanese: 'ユ', reading: 'yu', meaningVi: 'Katakana "yu"', exampleJa: 'ユニフォーム', exampleVi: 'đồng phục', strokeOrder: '2 nét: ngang dọc → ngang dài đáy', mnemonicVi: 'Giống số 1 nằm trên mặt phẳng.' },
  { id: 'k-yo', japanese: 'ヨ', reading: 'yo', meaningVi: 'Katakana "yo"', exampleJa: 'ヨーグルト', exampleVi: 'sữa chua', strokeOrder: '3 nét: khung chữ E quay trái', mnemonicVi: 'Chữ E xoay ngược.' },

  { id: 'k-ra', japanese: 'ラ', reading: 'ra', meaningVi: 'Katakana "ra"', exampleJa: 'ラーメン', exampleVi: 'mì ramen', strokeOrder: '2 nét: ngang trên → ngang phẩy dưới', mnemonicVi: 'Tô mì ramen có nắp mở.' },
  { id: 'k-ri', japanese: 'リ', reading: 'ri', meaningVi: 'Katakana "ri"', exampleJa: 'リズム', exampleVi: 'nhịp điệu', strokeOrder: '2 nét: dọc ngắn → dọc cong phải', mnemonicVi: 'Giống Hiragana り thẳng nét hơn.' },
  { id: 'k-ru', japanese: 'ル', reading: 'ru', meaningVi: 'Katakana "ru"', exampleJa: 'ルール', exampleVi: 'quy tắc', strokeOrder: '2 nét: phẩy trái → dọc hất phải', mnemonicVi: 'Rễ cây (root = ru) chia hai nhánh.' },
  { id: 'k-re', japanese: 'レ', reading: 're', meaningVi: 'Katakana "re"', exampleJa: 'レストラン', exampleVi: 'nhà hàng', strokeOrder: '1 nét: dọc xuống rồi hất lên phải', mnemonicVi: 'Nửa bên phải của chữ ル.' },
  { id: 'k-ro', japanese: 'ロ', reading: 'ro', meaningVi: 'Katakana "ro"', exampleJa: 'ロボット', exampleVi: 'rô-bốt', strokeOrder: '3 nét: hình vuông khép kín', mnemonicVi: 'Đầu chú rô-bốt (robot = ro) hình vuông.' },

  { id: 'k-wa', japanese: 'ワ', reading: 'wa', meaningVi: 'Katakana "wa"', exampleJa: 'ワイン', exampleVi: 'rượu vang', strokeOrder: '2 nét: dọc ngắn → ngang phẩy', mnemonicVi: 'Ly rượu vang góc cạnh (khác ウ vì không có chấm trên).' },
  { id: 'k-wo', japanese: 'ヲ', reading: 'o (wo)', meaningVi: 'Katakana "wo" (hiếm dùng)', exampleJa: 'ヲタク', exampleVi: 'cách viết nhấn mạnh âm o', strokeOrder: '3 nét: hai ngang → phẩy cong', mnemonicVi: 'Ít xuất hiện trong văn bản thường ngày.' },
  { id: 'k-n', japanese: 'ン', reading: 'n', meaningVi: 'Katakana "n"', exampleJa: 'パン', exampleVi: 'bánh mì', strokeOrder: '2 nét: chấm trên → hất từ dưới lên', mnemonicVi: 'Chấm nhỏ + nét hất từ dưới lên (khác ソ kéo từ trên xuống).' },
];

export const KANA_VARIATIONS: LessonItem[] = [
  { id: 'kv-ga', japanese: 'が / ガ', reading: 'ga (âm đục)', meaningVi: 'Hàng か + ゛(tenten) → が・ぎ・ぐ・げ・ご', exampleJa: 'がっこう', exampleVi: 'trường học', notesVi: 'Thêm dấu ゛(dakuten) biến âm k → g.' },
  { id: 'kv-za', japanese: 'ざ / ザ', reading: 'za (âm đục)', meaningVi: 'Hàng さ + ゛→ ざ・じ(ji)・ず・ぜ・ぞ', exampleJa: 'かぞく', exampleVi: 'gia đình', notesVi: 'Lưu ý じ đọc là "ji", không đọc "zi".' },
  { id: 'kv-da', japanese: 'だ / ダ', reading: 'da (âm đục)', meaningVi: 'Hàng た + ゛→ だ・ぢ(ji)・づ(zu)・で・ど', exampleJa: 'ともだち', exampleVi: 'bạn bè', notesVi: 'Trong tiếng Nhật hiện đại, じ và ず dùng phổ biến hơn ぢ và づ.' },
  { id: 'kv-ba', japanese: 'ば / バ', reading: 'ba (âm đục)', meaningVi: 'Hàng は + ゛→ ば・び・ぶ・べ・ぼ', exampleJa: 'かばん', exampleVi: 'cái cặp sách', notesVi: 'Thêm ゛biến hàng h → b.' },
  { id: 'kv-pa', japanese: 'ぱ / パ', reading: 'pa (âm bán đục)', meaningVi: 'Hàng は + ゜(maru) → ぱ・ぴ・ぷ・ぺ・ぽ', exampleJa: 'えんぴつ', exampleVi: 'bút chì', notesVi: 'Chỉ duy nhất hàng は có dấu tròn ゜(handakuten) tạo âm p.' },
  { id: 'kv-yoon-k', japanese: 'きゃ・きゅ・きょ', reading: 'kya · kyu · kyo (âm ghép)', meaningVi: 'Cột い + ゃ/ゅ/ょ nhỏ tạo 1 âm tiết', exampleJa: 'きょう', exampleVi: 'hôm nay', notesVi: 'Đọc gộp thành 1 nhịp duy nhất, khác với きや (2 nhịp).' },
  { id: 'kv-yoon-s', japanese: 'しゃ・しゅ・しょ', reading: 'sha · shu · sho (âm ghép)', meaningVi: 'し + ゃ/ゅ/ょ nhỏ', exampleJa: 'しゃしん', exampleVi: 'bức ảnh', notesVi: 'Âm ghép rất phổ biến trong từ vựng N5.' },
  { id: 'kv-yoon-c', japanese: 'ちゃ・ちゅ・ちょ', reading: 'cha · chu · cho (âm ghép)', meaningVi: 'ち + ゃ/ゅ/ょ nhỏ', exampleJa: 'おちゃ', exampleVi: 'trà', notesVi: 'Cũng áp dụng tương tự cho Katakana: キャ・シャ・チャ.' },
  { id: 'kv-sokuon', japanese: 'っ / ッ (âm ngắt)', reading: 'nhân đôi phụ âm sau', meaningVi: 'Dừng hơi 1 phách trước phụ âm kế tiếp', exampleJa: 'きって (kitte)', exampleVi: 'con tem', notesVi: 'Người Việt hay đọc lướt mất âm ngắt; hãy ngưng 1 nhịp rõ trước chữ て.' },
  { id: 'kv-choon', japanese: 'ああ / おう / ー (trường âm)', reading: 'kéo dài nguyên âm gấp đôi', meaningVi: 'Kéo dài 2 phách; Katakana dùng gạch ngang ー', exampleJa: 'おばあさん / コーヒー', exampleVi: 'bà / cà phê', notesVi: 'Phân biệt rõ おばさん (cô/dì) và おばあさん (bà) để tránh hiểu nhầm!' },
];

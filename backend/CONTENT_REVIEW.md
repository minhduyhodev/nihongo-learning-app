# Phiếu duyệt nội dung NihonUp

**Trạng thái hiện tại** Toàn bộ nội dung dưới đây chờ giáo viên tiếng Nhật duyệt. Nhóm NihonUp tự soạn bằng Codex cho bản thử nghiệm. Không sử dụng trích đoạn giáo trình, đề thi, dữ liệu người học hoặc bản ghi của bên thứ ba. Các bài nghe có lời và phụ đề để đối chiếu. Chưa có tệp âm thanh, hình hoặc video.

| Mã | Tệp | Phần cần duyệt | Kết quả |
|---|---|---|---|
| p1–p5 | app/learning.py | 5 câu xác định điểm xuất phát | Chờ duyệt |
| hiragana, katakana | app/content/kana.py | 46 chữ mỗi bảng, ví dụ và hai quiz | Chờ duyệt |
| dakuten, yoon | app/content/kana.py | Âm đục, bán đục và âm ghép của cả hai bảng | Chờ duyệt |
| sokuon, choon | app/content/kana.py | Phân biệt âm ngắt, trường âm và số nhịp | Chờ duyệt |
| n5-01 | app/content/n5.py | Giới thiệu bản thân, は, 人 | Chờ duyệt |
| n5-02 | app/content/n5.py | Sở hữu, の, 本 | Chờ duyệt |
| n5-03 | app/content/n5.py | Hẹn giờ, に, 一 | Chờ duyệt |
| n5-04 | app/content/n5.py | Di chuyển, で và へ, 車 | Chờ duyệt |
| n5-05 | app/content/n5.py | Bữa sáng, を, 水 | Chờ duyệt |
| n5-review | app/content/n5.py | Đọc, nghe, nói, viết và quiz tổng hợp | Chờ duyệt |

## Kiểm tra từng bài

- [ ] Đọc đối chiếu chữ Nhật, cách đọc, nhịp, trường âm và nghĩa tiếng Việt. Kiểm tra riêng cách đọc trợ từ は, へ, を.
- [ ] Xác nhận từ, câu mẫu, hội thoại và hướng dẫn kỹ năng tự nhiên, đúng trình độ. Đánh dấu kiến thức chưa được giới thiệu.
- [ ] Kiểm tra mẫu ngữ pháp, lỗi người Việt dễ mắc, bộ thủ, số nét, thứ tự nét, Hán Việt và âm On/Kun.
- [ ] Làm từng quiz trước khi xem đáp án. Xác nhận mỗi câu chỉ có một lựa chọn đúng và giải thích khớp. Không dùng điểm này để dự đoán điểm JLPT.
- [ ] Với media bổ sung, ghi nguồn, giấy phép và điều kiện ghi công. Nghe lại từng tệp cùng phụ đề.
- [ ] Ghi mã bài, phiên bản Git, ngày duyệt, người duyệt, nhận xét và quyết định bên dưới. Sửa và duyệt lại các mục còn sai.

## Nhật ký phê duyệt

Chưa có lần phê duyệt nào. Trường nội bộ `teacherReviewed` mặc định là `false` cho từng bài và câu hỏi, kể cả kiểm tra đầu vào. Các mục con dùng trạng thái của bài. Chỉ chuyển cờ sau khi có quyết định duyệt cho đúng phiên bản và cập nhật kiểm thử tương ứng. Từ điển chỉ trả về từ vựng thuộc bài đã duyệt.

# Quy tắc làm việc trong dự án

## Nội dung mới phải xếp A–Z

Khi thêm hoặc sửa nội dung học trong `app/content/`, đặt mục mới **đúng vị trí theo bảng chữ cái tiếng Pháp** để dễ tìm:

- `a1/vocab.json` (và các gói từ vựng sau này, ví dụ A2): xếp theo trường `fr`.
- `a1/verbs.json` (và các gói động từ sau này): xếp theo trường `inf`.
- Quy tắc xếp nằm ở `app/js/core/alpha.js` (`compareFr`, `sortAlpha`): không phân biệt hoa thường, dấu chỉ xét khi hai từ giống hệt chữ cái (`être` đứng trước `étudier`, `œuf` xếp như `oeuf`).
- Không đổi `id` của mục đã có, vì tiến độ học tham chiếu tới id.
- `tests/alpha.test.js` kiểm tra file dữ liệu đã xếp A–Z. Thêm từ sai chỗ thì test báo lỗi: `npm test`.
- Loại nội dung mới cũng cần xếp A–Z: khai báo trường xếp trong `ALPHA_KEY` (`app/js/core/content.js`) và thêm vào test.

Chủ ý: thẻ từ vựng và bài tập vẫn xáo ngẫu nhiên khi học. Thứ tự A–Z áp dụng cho danh sách, bảng và file dữ liệu.

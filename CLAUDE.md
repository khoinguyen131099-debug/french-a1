# Quy tắc làm việc trong dự án

- Chỉ từ vựng (theo `fr`) và động từ (theo `sort` nếu có, không thì `inf`; động từ phản thân khai báo `sort` là phần sau se/s') trong `app/content/` phải xếp A–Z: thêm mục ở đâu cũng được, rồi chạy `npm run sort-content`. Không đổi `id` mục đã có.
- Ngữ pháp, bài tập và code không xếp A–Z. `npm test` chỉ kiểm tra thứ tự của từ vựng và động từ (`tests/alpha.test.js`).
- Mỗi chủ đề ngữ pháp (`grammar.json`) phải có mục Luyện tập: ít nhất 2 ví dụ mẫu (`"demo": true`) và 8 bài tập trong `exercises.json`, gắn bằng trường `"grammar": "<id chủ đề>"`. `npm test` kiểm tra.
- Khi người dùng gửi tài liệu Leçon (bài), làm theo `docs/lecon-prompt.md`: tạo Leçon trong `app/content/a1/lessons.json` (tab Leçon, thầy dẫn từng bước) cùng ngữ pháp, từ vựng và bài tập đầy đủ. `npm test` kiểm tra cấu trúc Leçon (`tests/lessons.test.js`).
- Nội dung Leçon phải được thêm vào đúng tab học, không chỉ nằm trong `lessons.json`: từ mới vào `vocab.json` (tab Thẻ từ vựng); động từ mới vào `verbs.json` với đủ mọi thì của `TENSE_CATALOG` và ví dụ (tab Bảng chia động từ, bài luyện chia động từ tự sinh); chủ đề ngữ pháp vào `grammar.json` kèm Luyện tập (tab Ngữ pháp, tự có thẻ Leçon và nút lọc). `npm test` kiểm tra (`tests/lessons.test.js`).

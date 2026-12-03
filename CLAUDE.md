# Quy tắc làm việc trong dự án

- Chỉ từ vựng (theo `fr`) và động từ (theo `sort` nếu có, không thì `inf`; động từ phản thân khai báo `sort` là phần sau se/s') trong `app/content/` phải xếp A–Z: thêm mục ở đâu cũng được, rồi chạy `npm run sort-content`. Không đổi `id` mục đã có.
- Ngữ pháp, bài tập và code không xếp A–Z. `npm test` chỉ kiểm tra thứ tự của từ vựng và động từ (`tests/alpha.test.js`).
- Mỗi chủ đề ngữ pháp (`grammar.json`) phải có mục Luyện tập: ít nhất 2 ví dụ mẫu (`"demo": true`) và 8 bài tập trong `exercises.json`, gắn bằng trường `"grammar": "<id chủ đề>"`. `npm test` kiểm tra.

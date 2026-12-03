# Cấu trúc dữ liệu (Giai đoạn 1–2)

App chạy trực tiếp từ thư mục `app/`, không có bước build và không có thư viện ngoài.

## Hai loại dữ liệu tách riêng
| Loại | Nơi lưu | Ai ghi |
|---|---|---|
| **Nội dung học** (từ vựng, ngữ pháp...) | `app/content/`, JSON chỉ đọc, đóng gói trong app | Người phát triển |
| **Dữ liệu cá nhân** (tiến độ, mã thiết bị, bản chụp) | IndexedDB `french-a1-user` trên máy | App, khi bạn học |

Cập nhật nội dung không bao giờ đụng vào dữ liệu cá nhân.

## Nội dung học
- `content/manifest.json` liệt kê các gói: `{ id, level, type, file, sample? }`. `level` là `A1`, `A2`, sau này `B1`, `B2`. Thêm cấp độ hay loại mới chỉ cần thêm một dòng vào manifest và một file JSON.
- Mỗi mục có `id` **cố định, không đổi, không trùng** (ví dụ `a1.vocab.bonjour`). Tiến độ tham chiếu tới id này.
- Các loại gói (`type`) hiện có:
  - `vocab`: `{ id, fr, vi, pos, example: { fr, vi } }`. Danh từ thêm `gender` (`m`/`f`), `article` (`le`/`la`) và `elision: true` nếu bắt đầu bằng nguyên âm/h câm (mạo từ xác định thành `l'`).
  - `verbs`: `{ id, inf, vi, tenses: { present: { je, tu, il, nous, vous, ils } } }`.
  - `grammar`: `{ id, title_vi, title_fr, practice, sections: [{ h, p[], table?, examples[] }] }`.
  - `exercises` (câu tự soạn): `{ id, prompt_vi, answers[], wrong?, explain }`.
- **Bài tập mạo từ và chia động từ được sinh tự động** từ `vocab` và `verbs` (`js/core/exercises.js`). Thêm một danh từ hay một động từ là có thêm bài tập, kèm giải thích lỗi sai.
- Khi thêm file nội dung mới: thêm vào manifest. Service worker tự lưu offline các file trong manifest.

## Chấm bài (`js/core/grader.js`)
Mỗi câu trả lời chỉ rơi vào một loại, kiểm tra theo thứ tự:
1. Khớp đáp án chấp nhận (bỏ qua hoa/thường, dấu nháy cong, dấu câu cuối): **đúng**, 1 điểm.
2. Chỉ khác dấu (kể cả `oe` thay `œ`): **lỗi dấu**, 0,5 điểm.
3. Nằm trong `wrong` của câu hỏi: **sai** kèm giải thích tiếng Việt, loại `conjugation` hoặc `grammar`.
4. Gần đúng (sai 1 ký tự với từ từ 4 ký tự, 2 ký tự với chuỗi từ 12 ký tự): **lỗi chính tả**.
5. Còn lại: **sai**.

Lượt trả lời đạt từ 0,5 điểm được ghi là "đúng" vào tiến độ.

## Dữ liệu cá nhân (IndexedDB)
- `progress`: khóa `itemId` (mã từ vựng, hoặc mã bài tập như `a1.vocab.livre.def`, `a1.verb.etre.present.je`). Trường: `box` (0–5), `correct`, `wrong`, `lastSeen`, `updatedAt` (mili giây). Lưu ngay sau mỗi câu trả lời.
- `meta`: `deviceId`, `createdAt`, `lastBackupAt`.
- `snapshots`: tối đa 3 bản chụp tiến độ, tạo trước mỗi lần nhập sao lưu (dùng để hoàn tác).

- `mistakes` (IndexedDB phiên bản 2, thêm kho mới, không đụng dữ liệu cũ): sổ lỗi, khóa `id` = `<itemId>|wrong` (sai hoàn toàn) hoặc `<itemId>|half` (nửa điểm), nên hai loại luôn là hai bản ghi riêng. Trường: `severity`, `category` (`accent`, `spelling`, `conjugation`, `grammar`, hoặc `wrong` nếu chưa phân loại được), `type`, `prompt_vi`, `text`, `given` (câu người học gõ), `expected[]`, `explain`, `message`, `count`, `sessionId`, `firstAt`, `lastAt`, `updatedAt`. Câu đúng hoàn toàn không tạo bản ghi. Trả lời lại cùng câu trong cùng phiên chỉ cập nhật bản ghi, không tăng `count`; phiên khác thì `count` tăng 1.

## File sao lưu JSON (`format: 1`)
```
{ app: "french-a1", format: 1, exportedAt, deviceId, counts, checksum (SHA-256 của "data"),
  data: { progress: [ ... ], mistakes: [ ... ] } }  (mistakes là phần thêm; file cũ không có vẫn nhập được)
```
- Chỉ chứa dữ liệu cá nhân (tiến độ và sổ lỗi), không chứa nội dung học.
- Nhập = **gộp**: bản ghi có `updatedAt` mới hơn thắng, không xóa gì, trong một giao dịch duy nhất.
- Bị từ chối toàn bộ (không đổi gì) nếu: không phải JSON, sai `app`, `format` mới hơn app, bản ghi sai kiểu hoặc trùng `itemId`, `updatedAt` ở tương lai quá 7 ngày, `checksum` không khớp, file lớn hơn 5 MB.

## Chạy và kiểm thử
- `npm test`: kiểm thử phần sao lưu (Node, không cần cài gì).
- `python3 -m http.server 8123 --directory app`, rồi `node tests/e2e.cjs`: kiểm thử trình duyệt (cần Playwright có sẵn trong môi trường).

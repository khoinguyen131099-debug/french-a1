# Cấu trúc dữ liệu (Giai đoạn 1)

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
- Gói từ vựng: `{ id, fr, vi, pos, gender, example: { fr, vi } }`.
- Khi thêm file nội dung mới: thêm vào manifest. Service worker tự lưu offline các file trong manifest.

## Dữ liệu cá nhân (IndexedDB)
- `progress`: khóa `itemId`. Trường: `box` (0–5), `correct`, `wrong`, `lastSeen`, `updatedAt` (mili giây). Lưu ngay sau mỗi câu trả lời.
- `meta`: `deviceId`, `createdAt`, `lastBackupAt`.
- `snapshots`: tối đa 3 bản chụp tiến độ, tạo trước mỗi lần nhập sao lưu (dùng để hoàn tác).

## File sao lưu JSON (`format: 1`)
```
{ app: "french-a1", format: 1, exportedAt, deviceId, counts, checksum (SHA-256 của "data"),
  data: { progress: [ ... ] } }
```
- Chỉ chứa dữ liệu cá nhân, không chứa nội dung học.
- Nhập = **gộp**: bản ghi có `updatedAt` mới hơn thắng, không xóa gì, trong một giao dịch duy nhất.
- Bị từ chối toàn bộ (không đổi gì) nếu: không phải JSON, sai `app`, `format` mới hơn app, bản ghi sai kiểu hoặc trùng `itemId`, `updatedAt` ở tương lai quá 7 ngày, `checksum` không khớp, file lớn hơn 5 MB.

## Chạy và kiểm thử
- `npm test`: kiểm thử phần sao lưu (Node, không cần cài gì).
- `python3 -m http.server 8123 --directory app`, rồi `node tests/e2e.cjs`: kiểm thử trình duyệt (cần Playwright có sẵn trong môi trường).

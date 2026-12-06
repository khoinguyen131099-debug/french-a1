# File JSON để thêm từ vựng và động từ vào app

Dùng ở tab **Cài đặt → Thêm từ của tôi → Thêm từ từ file JSON → Chọn file JSON…** (chọn được nhiều file một lúc). File mẫu đầy đủ: `docs/vocab-mau.json` (cũng tải được bằng nút tải file mẫu trong app). Có thể đưa file này cho AI và nhờ soạn theo mẫu.

Từ nhập vào được lưu trên máy, nằm trong nhóm trình độ **JSON** và hiện ở các tab Từ vựng / Động từ, thẻ học, luyện tập, tìm kiếm giống từ có sẵn. Nhập lại cùng từ thì **cập nhật**, không nhân đôi. Mục lỗi bị bỏ qua và app báo lý do, các mục đúng vẫn được nhập.

Lưu ý: file không đặt được `id`, `level`, `module`, `priority`. App tự đặt (`user.vocab.<từ>`, level JSON). Muốn từ vào đúng module A1/A2 của app thì phải thêm vào `app/content/a1/vocab.json` (nhờ Claude Code).

## Khung file

```json
{
  "words": [ { ...từ vựng... } ],
  "verbs": [ { ...động từ... } ]
}
```

Có thể chỉ có `words` hoặc chỉ có `verbs`. Cũng được viết là một mảng các mục (mục có `inf` là động từ, còn lại là từ vựng). Tối đa 2000 mục và 2 MB mỗi file. Lưu file bằng UTF-8, dùng dấu nháy kép `"`.

## Từ vựng (`words`)

| Trường | Bắt buộc | Ý nghĩa |
|---|---|---|
| `fr` | có | Từ tiếng Pháp (tối đa 80 ký tự), viết đúng dấu: `cuisine`, `d'accord` |
| `vi` | có | Nghĩa tiếng Việt |
| `pos` | có | Loại từ: `n` danh từ, `adj` tính từ, `adv` trạng từ, `num` số từ, `expr` cụm từ, `interj` thán từ |
| `article` | danh từ: có | `le` hoặc `la` (chỉ hai giá trị này) |
| `hMute` | không | `true` nếu danh từ bắt đầu bằng h câm (l'heure, l'homme). Nguyên âm a e i o u tự suy ra, không cần ghi |
| `example` | không | `{ "fr": "câu Pháp", "vi": "bản dịch" }`. **Cần đủ cả hai**, hoặc bỏ cả `example` |
| `note` | không | Ghi chú cách dùng (tối đa 200 ký tự), dùng cho mọi loại từ |

Trường riêng theo loại từ (đều không bắt buộc):

- **Danh từ** (`n`): `plural` (số nhiều bất quy tắc, ví dụ `yeux`), `feminine` (dạng giống cái, ví dụ `amie`).
- **Tính từ** (`adj`): `forms` gồm đủ 4 dạng `{ "ms": "beau", "fs": "belle", "mp": "beaux", "fp": "belles" }` (đực/cái × số ít/số nhiều; thiếu dạng nào là lỗi, hoặc bỏ cả `forms`); `position`: `before` (đứng trước danh từ) hoặc `after` (đứng sau).
- **Số từ** (`num`): `digit` (chữ số, ví dụ `"5"`), `numKind`: `cardinal` (số đếm) hoặc `ordinal` (số thứ tự).
- **Cụm từ** (`expr`): `register`: `formal` (trang trọng), `neutral` (trung tính), `informal` (thân mật).

Ví dụ danh từ đủ trường:

```json
{ "fr": "salon", "vi": "phòng khách", "pos": "n", "article": "le", "plural": "salons",
  "example": { "fr": "Le salon est grand.", "vi": "Phòng khách rộng." } }
```

## Động từ (`verbs`)

| Trường | Bắt buộc | Ý nghĩa |
|---|---|---|
| `inf` | có | Nguyên mẫu: `rêver`. Động từ phản thân ghi cả `se`/`s'` |
| `vi` | có | Nghĩa tiếng Việt |
| `aux` | có | Trợ động từ passé composé: `avoir` hoặc `etre` (viết không dấu) |
| `pp` | có | Participe passé: `rêvé` |
| `tenses` | có, ít nhất 1 thì | Bảng chia. Mỗi thì **đủ 6 ngôi** `je, tu, il, nous, vous, ils` |
| `examples` | không | Ví dụ theo thì: `{ "present": { "fr": "...", "vi": "..." } }`. Mỗi ví dụ cần đủ cả hai |

Tên thì hợp lệ: `present`, `futur_proche`, `passe_compose`, `imparfait`, `futur_simple`. Chỉ cần điền thì bạn có; thì đã điền thì phải đủ 6 ngôi.

```json
{
  "inf": "rêver", "vi": "mơ", "aux": "avoir", "pp": "rêvé",
  "tenses": { "present": { "je": "rêve", "tu": "rêves", "il": "rêve", "nous": "rêvons", "vous": "rêvez", "ils": "rêvent" } },
  "examples": { "present": { "fr": "Je rêve de Paris.", "vi": "Tôi mơ về Paris." } }
}
```

## Lỗi thường gặp

- Thiếu dấu phẩy hoặc dấu ngoặc: app báo "Không phải JSON hợp lệ". Kiểm tra file bằng một trình xem JSON trước.
- Danh từ thiếu `article`, hoặc `article` khác `le`/`la`.
- `example` chỉ có `fr` mà thiếu `vi` (hoặc ngược lại).
- Tính từ có `forms` nhưng thiếu dạng.
- Động từ có thì nhưng thiếu ngôi, hoặc `aux` viết `être` có dấu (phải là `etre`).
- Dùng `pos` ngoài 6 loại trên (ví dụ `verb` cho từ vựng: động từ phải để trong `verbs`).

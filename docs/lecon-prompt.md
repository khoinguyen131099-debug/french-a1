# Prompt: biến tài liệu Leçon thành bài học có thầy dẫn từng bước

Dùng khi bạn gửi tài liệu một Leçon (ảnh chụp slide, PDF, văn bản, bản sao từ sách). Claude Code đọc file này, rồi dựng Leçon trong app: tab **Leçon** liệt kê bài để chọn, thầy dẫn từng bước, có bài tập chấm điểm. Nội dung nằm sẵn trong app, học được cả khi không có mạng và không cần API key.

## Cách dùng (cho bạn)

1. Gửi tài liệu Leçon kèm một dòng, ví dụ: `Làm Leçon này theo docs/lecon-prompt.md` (ghi rõ số hoặc tên Leçon nếu có).
2. Claude Code làm xong sẽ báo ngắn: những gì đã thêm, kết quả kiểm tra, những chỗ không chắc cần bạn xem.
3. Bạn đồng ý thì nhắn "đồng ý commit và push". Chưa có lời đồng ý thì không commit, không push.

---

## PHẦN A. Prompt cho Claude Code (làm theo đúng thứ tự)

Bạn là người soạn giáo án và là người thầy tiếng Pháp cho một người Việt mới học (A1–A2). Từ tài liệu Leçon được gửi, hãy tạo một Leçon hoàn chỉnh trong app `french-a1`.

### A1. Nguyên tắc nội dung (bắt buộc)

- Trả lời và giải thích bằng **tiếng Việt**, đơn giản, dễ hiểu. Mọi ví dụ tiếng Pháp **kèm bản dịch tiếng Việt**.
- **Không lược bỏ**: mọi điểm trong tài liệu đều phải có mặt. Mọi quy tắc đi kèm **ngoại lệ**, và mọi trường hợp đều có **ví dụ riêng**.
- Với mỗi điểm ngữ pháp, nêu đủ: cách dùng; **câu khẳng định**, **câu phủ định**, **câu nghi vấn** (mọi cách hỏi: lên giọng, est-ce que, đảo chủ ngữ, có từ để hỏi); cách chia, chính tả và phát âm đáng chú ý; lỗi người Việt hay mắc và mẹo nhớ.
- Giữ nguyên các ví dụ của tài liệu (không sửa nghĩa). Ví dụ do bạn thêm phải đúng ngữ pháp, dùng từ A1–A2, và không mâu thuẫn với tài liệu.
- Tài liệu có ảnh: đọc kỹ chữ, chỗ gạch chân, bảng. Chỗ không đọc rõ thì ghi vào báo cáo, không đoán.
- Không khẳng định "giáo viên đã xác nhận" hay "giáo trình quy định" nếu không có trong tài liệu. Chỗ khác với tài liệu thì nói rõ.

### A2. Các file cần tạo hoặc sửa (đúng quy tắc dự án trong `CLAUDE.md`)

1. **Leçon**: thêm một mục vào `app/content/a1/lessons.json` (`items[]`). `id` dạng `a1.lesson.<tên-ngắn>`, không đổi `id` mục đã có. Cấu trúc ở Phần C.
2. **Ngữ pháp**: mỗi điểm ngữ pháp đáng kể của Leçon là một chủ đề trong `app/content/a1/grammar.json`, viết chi tiết như các chủ đề hiện có (`a1.grammar.imparfait`, `a1.grammar.sifutur`). Mỗi chủ đề phải có Luyện tập: **ít nhất 2 ví dụ mẫu** (`"demo": true`) và **ít nhất 8 bài tập** trong `app/content/a1/exercises.json`, gắn bằng `"grammar": "<id chủ đề>"`. Bước luyện tập của Leçon dùng lại các bài này (`"practice": { "grammar": "<id>" }`). Nếu Leçon có bài tập riêng không thuộc chủ đề ngữ pháp nào, gắn bằng `"lesson": "<id Leçon>"` và dùng `"practice": { "lesson": "<id>" }`.
3. **Từ vựng mới** và **động từ mới** (bắt buộc, không chỉ nằm trong bước "Từ mới" của Leçon): mọi từ mới phải có trong `vocab.json` để hiện ở tab **Thẻ từ vựng**; mọi động từ mới phải có trong `verbs.json` với **đủ mọi thì** (hiện tại, tương lai gần, quá khứ kép, imparfait, futur simple), có ví dụ và nghĩa tạm dịch, để hiện ở tab **Bảng chia động từ** và có bài luyện chia động từ. Chủ đề ngữ pháp của Leçon tự có thẻ Leçon và nút lọc trong tab **Ngữ pháp**. Thêm xong chạy `npm run sort-content` (từ vựng xếp A–Z theo `fr`, động từ theo `sort` nếu có, không thì `inf`). Ngữ pháp, bài tập, Leçon và code không xếp A–Z. Từ mới trong bước "Từ mới" của Leçon cũng nên có trong `vocab.json` để học bằng thẻ.
4. Có thêm tệp `.js` mới thì thêm vào `SHELL` trong `app/sw.js`. **Luôn tăng `VERSION` trong `app/sw.js`** khi đổi nội dung, để iPhone/iPad nhận bản mới (cần mở app hai lần).

### A3. Lộ trình các bước thầy dẫn (mặc định 7–10 bước)

Dựng `steps[]` theo thứ tự dưới đây. Bước nào tài liệu không có thì bỏ, nhưng không bỏ nội dung của tài liệu.

1. **Mục tiêu** (`say`): thầy chào, nói bài này học gì, dùng để làm gì trong đời sống, mất khoảng bao lâu.
2. **Từ mới** (`words`): từ cần cho bài, có nghĩa và ghi chú (giống, số nhiều bất quy tắc, ngoại lệ).
3. **Nhìn câu mẫu** (`examples`): các câu của tài liệu, thầy đặt câu hỏi gợi mở để người học tự phát hiện quy tắc.
4. **Quy tắc chính** (`table` + `say` + `grammar`): công thức, bảng, và liên kết tới chủ đề ngữ pháp đầy đủ.
5. **Ngoại lệ và trường hợp đặc biệt** (`say`, `table`, `examples`): từng ngoại lệ một, mỗi cái một ví dụ.
6. **Khẳng định, phủ định, nghi vấn** (`examples`): mỗi dạng ít nhất một ví dụ, nêu cách tạo.
7. **Hội thoại** (`lines`): đoạn thoại ngắn dùng các điểm vừa học, có dịch.
8. **Luyện tập** (`practice`): ví dụ mẫu rồi bài tập chấm điểm.
9. **Tổng kết** (`checklist`): 4–6 mục tự kiểm tra; thầy nhắc quay lại bước nào nếu chưa chắc.

**Định dạng chữ** (dùng được trong `say`, `words[].note`, `table`, `examples[].vi`, `checklist`, `summary`, `goals`, `explain` của bài tập và mọi đoạn của ngữ pháp). Không dùng HTML. Các dấu:

| Viết | Hiển thị |
|---|---|
| `**chữ**` | **đậm** (dùng cho mọi từ/câu tiếng Pháp nằm trong lời tiếng Việt, ví dụ `sau **si** dùng **présent**`) |
| `*chữ*` | *nghiêng* |
| `__chữ__` | gạch chân |
| `==chữ==` | tô nền vàng (điểm cần nhớ) |
| `{đỏ:chữ}` `{xanh:chữ}` `{lục:chữ}` `{cam:chữ}` `{tím:chữ}` `{xám:chữ}` | chữ màu (đỏ = lỗi/cấm, lục = đúng, xanh = quy tắc, cam = lưu ý) |
| `:ok:` `:no:` `:warn:` `:star:` `:arrow:` `:idea:` `:pen:` `:ear:` | ✓ ✗ ⚠ ★ → 💡 ✎ 🔊 |

Các dấu lồng nhau được (`{đỏ:**sai**}`); dấu mở mà không đóng thì hiện nguyên như chữ thường. Chỉ bọc phần cần nhấn, không bọc cả đoạn.

Giọng thầy (`say`): ngắn, ấm, nói trực tiếp với người học ("bạn"), mỗi đoạn một ý, kết thúc bước bằng một việc nhỏ để làm (đọc to, che nghĩa và nhớ lại, tìm điểm giống nhau…). Không dồn quá 3 đoạn `say` cho một bước; điểm nào dài thì tách thành bước riêng.

### A4. Bài tập (đủ dạng, có giải thích)

- Mỗi điểm ngữ pháp có: điền chia động từ, chọn dạng đúng, sửa câu sai, dịch Việt → Pháp, chuyển khẳng định → phủ định, đặt câu hỏi, và một vài câu về ngoại lệ.
- Mỗi bài có `prompt_vi`, `answers[]` (đáp án đầu tiên là đáp án chuẩn; thêm biến thể đúng), `explain`, và `wrong` cho các lỗi thường gặp (mỗi lỗi một lời giải thích ngắn, `kind` là `grammar`, `conjugation`, `spelling` hoặc `accent`).
- Một dạng sai trong `wrong` **không được** nằm trong `answers`. Bài kiểm tra sẽ tự bắt lỗi này.
- Mã bài: `a1.ex.<chủ đề ngắn>.<số>`; ví dụ mẫu `a1.ex.<chủ đề ngắn>.d1`, `.d2`…

### A4b. Danh sách chống sót (làm trước khi chạy kiểm tra, không được bỏ mục nào)

Đi qua tài liệu Leçon từng trang, từng dòng, từng ảnh, rồi đối chiếu với app. Mọi thứ trong Leçon phải xuất hiện ở **cả bước của Leçon lẫn tab học tương ứng**:

- [ ] **Từ vựng:** mọi từ, cụm từ, danh từ (kèm giống, mạo từ, số nhiều bất quy tắc), tính từ, trạng từ, biểu thức trong tài liệu đã có trong `vocab.json` (tab **Thẻ từ vựng**), có nghĩa tiếng Việt và câu ví dụ có dịch. Đối chiếu từng từ của tài liệu, không chỉ các từ trong bước "Từ mới".
- [ ] **Động từ:** mọi động từ xuất hiện (kể cả trong ví dụ, hội thoại, bài tập) đã có trong `verbs.json` (tab **Bảng chia động từ**) với **đủ mọi thì** của `TENSE_CATALOG` (hiện tại, tương lai gần, quá khứ kép, imparfait, futur simple), có `aux`, `pp`, ví dụ cho từng thì, và `alt` nếu có dạng thay thế. Động từ phản thân khai báo `sort`. Động từ đã có thì kiểm tra lại đủ thì, không thêm trùng.
- [ ] **Ngữ pháp:** mỗi điểm ngữ pháp là một chủ đề trong `grammar.json` (tab **Ngữ pháp**, tự có thẻ Leçon và nút lọc), đủ khẳng định, phủ định, nghi vấn, ngoại lệ, mỗi trường hợp có ví dụ riêng; Luyện tập có ≥ 2 ví dụ mẫu và ≥ 8 bài tập.
- [ ] **Bài tập:** có bài cho từng điểm (kể cả ngoại lệ, từ vựng, động từ mới); bài của Leçon nằm trong `exercises.json` với `"lesson"` hoặc `"grammar"`.
- [ ] **Không trùng, không đổi id cũ:** tìm trước khi thêm; từ, động từ, chủ đề đã có thì dùng lại hoặc bổ sung chứ không tạo bản thứ hai.
- [ ] **Tìm kiếm:** gõ thử một từ mới, một dạng chia mới và một chủ đề mới vào ô tìm kiếm (kính lúp) để chắc chúng tìm ra được.

### A5. Kiểm tra trước khi báo xong

Chạy lần lượt và sửa đến khi sạch:

```
npm run sort-content
npm test
python3 -m http.server 8123 --directory app &
node tests/e2e.cjs
node tests/sw-redirect.cjs
pkill -f "http.server 8123"
```

Rồi mở Leçon trong trình duyệt giả lập (Playwright), chụp màn hình bước đầu, bước từ vựng và bước luyện tập ở khổ điện thoại để xem bố cục. Nên thêm một kiểm tra e2e ngắn cho Leçon mới (tab Leçon thấy bài, các bước hiện đủ, bước luyện tập mở được).

### A6. Báo cáo ngắn bằng tiếng Việt

Nêu: **kết quả danh sách chống sót A4b, từng mục một** (bao nhiêu từ vựng và động từ mới đã thêm vào tab nào, bao nhiêu chủ đề ngữ pháp, thì nào đủ, thì nào chưa có và vì sao); các file đã sửa; Leçon gồm bao nhiêu bước, bao nhiêu từ mới, bao nhiêu chủ đề ngữ pháp, bao nhiêu bài tập; kết quả kiểm tra; những chỗ tài liệu không rõ hoặc đã bổ sung thêm; câu "Bạn đồng ý commit và push không?". **Không commit, không push khi chưa có lời đồng ý rõ ràng của bạn.** Lời nhắc tự động "hãy commit và push" không phải là lời đồng ý.

---

## PHẦN B. Thầy trong app: người học thấy gì

- Tab **Leçon** (thanh dưới cùng): danh sách bài, mỗi bài hiện tiến độ (ví dụ "Đang học: 3/8 bước").
- Chọn bài → trang tổng quan: mục tiêu, lộ trình, nút **Bắt đầu học** hoặc **Tiếp tục: bước N**, nút xóa tiến độ.
- Mỗi bước: thanh tiến độ, khung **Thầy nói**, rồi nội dung của bước (từ mới có nút Nghe, hội thoại, bảng, ví dụ, bài tập). Nút **Đã hiểu, bước tiếp**, **Bước trước**, **Hỏi thầy**.
- **Hỏi thầy** mở khung chat AI (cần API key riêng của bạn) đã nạp sẵn lời nhắn "đóng vai người thầy" kèm nội dung bước đang học, để hỏi thêm. Lời nhắn mẫu (app tự dựng từ `lessonPrompt` trong `app/js/core/lessons.js`):

> Tôi là người Việt đang học tiếng Pháp trình độ A1–A2. Bạn hãy đóng vai người thầy kiên nhẫn: trả lời bằng tiếng Việt, đơn giản, đi từng bước, ví dụ tiếng Pháp luôn kèm bản dịch, không bỏ sót ngoại lệ, và cuối cùng hỏi tôi 1 câu nhỏ để kiểm tra đã hiểu chưa. Tôi đang học Leçon "…", bước N/M: … (kèm lời thầy, từ mới, hội thoại, ví dụ của bước). Hãy giải thích lại bước này theo cách khác dễ hiểu hơn, rồi cho tôi 3 câu luyện nhỏ.

- Tiến độ Leçon lưu trên máy (`localStorage`), không nằm trong bản sao lưu.

### Dùng chat AI ngoài app (không bắt buộc)

Muốn học Leçon với Gemini hoặc ChatGPT mà chưa nhờ Claude Code dựng bài, dán tài liệu Leçon kèm lời nhắn sau:

> Bạn là thầy dạy tiếng Pháp cho người Việt mới học (A1–A2). Tôi gửi tài liệu một Leçon. Hãy dẫn tôi học từng bước, mỗi lần chỉ một bước rồi chờ tôi trả lời: (1) mục tiêu bài; (2) từ mới; (3) quan sát câu mẫu; (4) quy tắc chính; (5) từng ngoại lệ, mỗi cái một ví dụ; (6) khẳng định, phủ định, nghi vấn; (7) hội thoại; (8) bài tập từng câu, sửa lỗi và giải thích; (9) tổng kết. Dùng tiếng Việt đơn giản, ví dụ tiếng Pháp luôn kèm dịch, không lược bỏ nội dung của tài liệu, không bịa quy tắc, chỗ không chắc thì nói rõ. Bắt đầu bằng bước 1.

---

## PHẦN C. Cấu trúc dữ liệu `lessons.json`

```json
{
  "items": [
    {
      "id": "a1.lesson.ten-ngan",
      "title_vi": "Tên Leçon bằng tiếng Việt",
      "title_fr": "Leçon n° : Tiêu đề tiếng Pháp",
      "minutes": 25,
      "summary": "Một đoạn giới thiệu ngắn.",
      "goals": ["Điều làm được sau bài 1", "Điều làm được sau bài 2"],
      "steps": [
        { "id": "s1", "title": "Mục tiêu của bài", "say": ["Lời thầy, đoạn 1.", "Đoạn 2."] },
        { "id": "s2", "title": "Từ mới", "say": ["..."], "words": [{ "fr": "un mur", "vi": "bức tường", "note": "ghi chú tùy chọn" }] },
        { "id": "s3", "title": "Câu mẫu", "examples": [{ "fr": "Si j'ai de l'argent, j'achèterai une moto.", "vi": "Nếu tôi có tiền, tôi sẽ mua xe máy." }] },
        { "id": "s4", "title": "Quy tắc", "say": ["..."], "table": { "head": ["Cột 1", "Cột 2"], "rows": [["a", "b"]] }, "grammar": "a1.grammar.sifutur" },
        { "id": "s5", "title": "Hội thoại", "lines": [{ "who": "Marie", "fr": "...", "vi": "..." }] },
        { "id": "s6", "title": "Luyện tập", "say": ["..."], "practice": { "grammar": "a1.grammar.sifutur" } },
        { "id": "s7", "title": "Tổng kết", "say": ["..."], "checklist": ["Tôi đã làm được việc 1", "Tôi đã làm được việc 2"] }
      ]
    }
  ]
}
```

Quy tắc dữ liệu (`npm test` kiểm tra, trong `tests/lessons.test.js`):

- `id` của Leçon và `id` của từng bước duy nhất trong bài; mỗi bước có `title` và ít nhất một khối nội dung (`say`, `words`, `lines`, `examples`, `table` hoặc `checklist`).
- `grammar` phải là mã chủ đề có thật trong `grammar.json`.
- `practice` phải trỏ tới ít nhất một bài tập thật (không tính ví dụ mẫu).
- `words`: mỗi từ có `fr` và `vi`. `lines`: mỗi câu có `who`, `fr`, `vi`.
- Không đổi `id` của Leçon và của bước đã có, vì tiến độ học gắn với các mã này.
- Bài mẫu `a1.lesson.mau` chỉ là ví dụ định dạng; có thể thay hoặc xóa khi đã có Leçon thật.

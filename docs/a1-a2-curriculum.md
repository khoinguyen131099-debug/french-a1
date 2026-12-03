# Khung chương trình tiếng Pháp A1–A2 cho người Việt tự học

> Phạm vi: tài liệu thiết kế (không phải dữ liệu ứng dụng). Không sửa JSON nội dung, không có code.
> Lưu ý: chương trình này **được thiết kế theo định hướng** các mô tả năng lực A1–A2 của CEFR; nó **không** tương đương và **không** được CEFR hay bất kỳ tổ chức nào chứng nhận. Mọi con số về giờ học và số từ là ước tính thực dụng, không phải số liệu chính thức.
> Ký hiệu: **★** = chủ động (phải tự dùng được khi nói/viết), **○** = nhận biết (hiểu khi đọc/nghe), **◆** = mở rộng (học nếu còn thời gian). Mặc định một mục không ghi ký hiệu là ★.

---

## 1. Tổng quan chương trình

### 1.1 Đầu ra theo cấp độ

**A1 (khởi đầu)** — người học có thể:
- Hiểu và dùng các câu quen thuộc hằng ngày, chào hỏi, giới thiệu bản thân và người khác.
- Hỏi và trả lời về thông tin cá nhân (tên, nơi ở, nghề, gia đình, tuổi).
- Gọi đồ ăn thức uống, hỏi giá, hỏi giờ, hỏi đường rất cơ bản.
- Giao tiếp đơn giản nếu người đối thoại nói chậm, rõ và sẵn sàng giúp.

**A2 (sơ cấp)** — người học có thể:
- Hiểu câu và cách diễn đạt thường gặp về các lĩnh vực gần gũi (gia đình, mua sắm, nơi ở, công việc, sức khỏe, du lịch).
- Trao đổi trong tình huống đơn giản, quen thuộc, cần trao đổi thông tin trực tiếp.
- Mô tả ngắn gọn bản thân, môi trường xung quanh, thói quen; kể sự việc đã xảy ra và nói về kế hoạch gần.
- Viết tin nhắn, email ngắn, điền biểu mẫu.

### 1.2 Bốn kỹ năng

| Kỹ năng | A1 | A2 |
|---|---|---|
| Nghe | Nhận ra từ và câu rất chậm, rõ; số, giờ, giá; câu hỏi quen thuộc | Nắm ý chính trong đoạn thoại ngắn, thông báo, tin nhắn thoại đơn giản |
| Nói | Câu một mệnh đề; hỏi đáp có sẵn mẫu; giới thiệu bản thân | Trao đổi 3–5 câu; kể chuyện quá khứ ngắn; mời, từ chối, hẹn; gọi điện đơn giản |
| Đọc | Biển báo, thực đơn, tin nhắn ngắn, biểu mẫu | Email ngắn, quảng cáo, thông báo, bài đọc 80–150 từ |
| Viết | Điền biểu mẫu; 2–4 câu giới thiệu; ghi chú ngắn | Thư/email 5–8 câu; mô tả; kể một hoạt động đã làm |

Tiếng Việt không chia động từ, không có giống danh từ, không có mạo từ: ba điểm này cần **luyện lặp lại** từ module đầu và xuyên suốt cả hai cấp.

### 1.3 Thời lượng tham khảo (30–60 phút/ngày)

- Nhịp học đề xuất: 5–6 ngày/tuần, trung bình 45 phút ≈ 4–4,5 giờ/tuần.
- **A1:** 10 module × 2 tuần + 2 tuần ôn tập = **22 tuần** (≈ 85–100 giờ).
- **A2:** 9 module × 2 tuần + 2 tuần ôn tập = **20 tuần** (≈ 80–90 giờ).
- Tổng khoảng **42 tuần (~10 tháng)** nếu học đều. Người học nhanh có thể rút còn 1,5 tuần/module; người học chậm có thể kéo 3 tuần/module. Các con số giờ học trong tài liệu của các tổ chức khác nhau nhiều; đây chỉ là mốc để lập lịch.
- Mỗi buổi 45 phút gợi ý: 10 phút ôn đến hạn, 20 phút nội dung mới, 10 phút luyện nói/nghe hoặc viết, 5 phút ghi lỗi (khớp với màn hình **Học hôm nay** và **Sổ lỗi sai** của ứng dụng).

### 1.4 Quy mô từ vựng (ước tính)

| | Chủ động (★) | Nhận biết (○) | Tổng |
|---|---|---|---|
| A1 | ~300 | ~200 | ~500 |
| A2 (thêm) | ~350 | ~250 | ~600 |
| Cộng dồn đến hết A2 | ~650 | ~450 | ~1100 |

Mục tiêu MVP đã thống nhất trước đó (**300 từ A1 + 300 từ A2 chủ động**) nằm trong phạm vi này. Danh sách ở mục 3 là **danh sách lõi**: đủ để dạy từng module; phần còn lại mở rộng khi triển khai module.

---

## 2. Các module

Tổng cộng **19 module: 10 A1 + 9 A2**. Mỗi module học khoảng 2 tuần. Mã G.. là mã chủ điểm ngữ pháp ở mục 4; mã V.. là nhóm động từ ở mục 5.

**Tiêu chí hoàn thành chung** (áp dụng cho mọi module): **điều kiện chính là làm bài kiểm tra cuối module đạt ít nhất 80%.** Các việc sau là *khuyến nghị*, không bắt buộc: xem lại các lỗi sai, ôn các từ chưa nhớ, và đọc to các câu mẫu của module không nhìn bản dịch.

### Tổng quan

| Mã | Tên | Cấp |
|---|---|---|
| A1.1 | Chào hỏi và giới thiệu bản thân | A1 |
| A1.2 | Con người, quốc tịch, nghề nghiệp | A1 |
| A1.3 | Đồ vật xung quanh | A1 |
| A1.4 | Gia đình và nhà ở | A1 |
| A1.5 | Ăn uống | A1 |
| A1.6 | Thành phố và di chuyển | A1 |
| A1.7 | Thời gian, ngày giờ, hỏi thông tin | A1 |
| A1.8 | Sở thích và hoạt động | A1 |
| A1.9 | Mua sắm, quần áo, giá cả | A1 |
| A1.10 | Tổng hợp A1 và tình huống thực tế | A1 |
| A2.1 | Ngày thường và thói quen | A2 |
| A2.2 | Kể chuyện đã xảy ra (1): passé composé với avoir | A2 |
| A2.3 | Du lịch và kỳ nghỉ: passé composé với être | A2 |
| A2.4 | Sức khỏe và cơ thể | A2 |
| A2.5 | Nơi ở, mô tả và so sánh | A2 |
| A2.6 | Công việc và giao tiếp công sở | A2 |
| A2.7 | Quá khứ mô tả: imparfait | A2 |
| A2.8 | Kế hoạch, lời mời, tương lai | A2 |
| A2.9 | Du lịch, dịch vụ, thông tin và tổng hợp A2 | A2 |

### Module A1

**A1.1 — Chào hỏi và giới thiệu bản thân**
- Mục tiêu giao tiếp: chào, tạm biệt, hỏi thăm, tự giới thiệu, nói tên, hỏi "Bạn tên gì?", yêu cầu nhắc lại.
- Từ vựng: chào hỏi, lịch sự, số 0–20, bảng chữ cái, lời hướng dẫn trong lớp.
- Ngữ pháp: G01, G02, G03, G04, G16 (số 0–20).
- Động từ: être, s'appeler; cụm cố định: je ne comprends pas.
- Kỹ năng: nghe nhận ra tên và số; nói tự giới thiệu 3–4 câu; đọc biểu mẫu tên/tuổi; viết điền tên, ngày sinh.
- Tiên quyết: không.
- Hoàn thành: giới thiệu được bản thân và hỏi lại người đối diện (tu/vous), đánh vần được tên mình, đếm đến 20.

**A1.2 — Con người, quốc tịch, nghề nghiệp**
- Mục tiêu: nói quốc tịch, nơi ở, nghề nghiệp; mô tả người đơn giản.
- Từ vựng: quốc gia, quốc tịch, nghề, ngôn ngữ, trạng thái hôn nhân.
- Ngữ pháp: G05, G06, G07, G08.
- Động từ: être (ôn), habiter, parler, travailler, étudier.
- Kỹ năng: nghe hiểu phần giới thiệu ngắn; nói về bản thân và một người khác; viết 4–5 câu giới thiệu.
- Tiên quyết: A1.1.
- Hoàn thành: giới thiệu người khác đúng giống, chia đúng 6 ngôi của động từ -er, phân biệt c'est / il est.

**A1.3 — Đồ vật xung quanh**
- Mục tiêu: nói có gì ở đâu, mô tả đồ vật (màu, kích cỡ), hỏi đáp "Đây là gì?".
- Từ vựng: đồ lớp học, đồ dùng, màu sắc, tính từ đơn giản.
- Ngữ pháp: G09, G10, G11, G12, G13.
- Động từ: avoir, regarder (ôn -er).
- Kỹ năng: nghe nhận danh sách đồ vật; nói mô tả phòng/đồ vật; đọc nhãn, danh sách; viết 4–5 câu mô tả bàn học.
- Tiên quyết: A1.2.
- Hoàn thành: dùng đúng le/la/l'/les/un/une/des; đổi số nhiều cơ bản; đặt tính từ đúng chỗ và hòa hợp.

**A1.4 — Gia đình và nhà ở**
- Mục tiêu: giới thiệu gia đình, nói tuổi, mô tả nhà, nói mình có/không có gì.
- Từ vựng: thành viên gia đình, các phòng, đồ nội thất cơ bản.
- Ngữ pháp: G14, G15, G16 (tuổi).
- Động từ: avoir (tuổi), être, habiter (ôn).
- Kỹ năng: nghe thông tin gia đình; nói về gia đình; viết đoạn 5–6 câu về gia đình.
- Tiên quyết: A1.3.
- Hoàn thành: dùng mon/ma/mes, son/sa/ses đúng; phủ định ne…pas và pas de; nói tuổi bằng avoir.

**A1.5 — Ăn uống**
- Mục tiêu: gọi món ở quán, nói thích/không thích đồ ăn, hỏi giá món.
- Từ vựng: đồ ăn, đồ uống, bữa ăn, lượng, dụng cụ ở bàn.
- Ngữ pháp: G17, G18, G19.
- Động từ: vouloir (je voudrais), prendre, boire, manger.
- Kỹ năng: nghe thực đơn và lời gọi món; nói gọi món; đọc thực đơn; viết danh sách mua sắm.
- Tiên quyết: A1.4.
- Hoàn thành: phân biệt le/un/du; gọi món lịch sự; phủ định với pas de.

**A1.6 — Thành phố và di chuyển**
- Mục tiêu: nói đi đâu, ở đâu, hỏi và chỉ đường đơn giản, đi phương tiện.
- Từ vựng: địa điểm trong thành phố, phương tiện, phương hướng.
- Ngữ pháp: G20, G21, G22.
- Động từ: aller, venir, prendre (ôn), tourner, traverser.
- Kỹ năng: nghe chỉ đường ngắn; nói hỏi đường, nói đi đâu; đọc biển chỉ dẫn; viết một lời chỉ đường 3 câu.
- Tiên quyết: A1.5.
- Hoàn thành: dùng đúng à/au/à la/aux, en/au/aux với quốc gia; chia aller, venir; hỏi và hiểu chỉ đường cơ bản.

**A1.7 — Thời gian, ngày giờ, hỏi thông tin**
- Mục tiêu: nói giờ, ngày, lịch hằng tuần; hỏi thông tin cần thiết.
- Từ vựng: giờ, buổi trong ngày, thứ, tháng (nhận biết), từ chỉ thời điểm, từ để hỏi.
- Ngữ pháp: G23, G24, G25, G26.
- Động từ: -er (ôn), commencer; cụm cố định finir à … (chưa học chia -ir đầy đủ).
- Kỹ năng: nghe giờ và ngày; nói thời khóa biểu; đọc lịch, tin nhắn hẹn; viết lời hẹn ngắn.
- Tiên quyết: A1.6.
- Hoàn thành: nói đúng giờ (24h và 12h), dùng lundi / le lundi đúng, đặt được 6 loại câu hỏi.

**A1.8 — Sở thích và hoạt động**
- Mục tiêu: nói thích/không thích, hoạt động cuối tuần, tần suất.
- Từ vựng: thể thao, âm nhạc, giải trí, trạng từ tần suất và mức độ.
- Ngữ pháp: G27, G28, G29.
- Động từ: aimer, faire, jouer, finir, choisir.
- Kỹ năng: nghe hội thoại về sở thích; nói về cuối tuần; đọc quảng cáo hoạt động; viết đoạn 5–6 câu về sở thích.
- Tiên quyết: A1.7.
- Hoàn thành: dùng faire du / jouer au / jouer du đúng; chia -ir nhóm 2; nói tần suất đúng vị trí.

**A1.9 — Mua sắm, quần áo, giá cả**
- Mục tiêu: hỏi giá, chọn, thử đồ, mua hàng; nói điều sắp làm.
- Từ vựng: quần áo, giá tiền, số 21–100, cửa hàng.
- Ngữ pháp: G30, G31, G32, G33.
- Động từ: acheter, coûter, payer, essayer, pouvoir, aller (futur proche).
- Kỹ năng: nghe giá và số; nói mua hàng; đọc nhãn giá; viết danh sách mua và một tin nhắn nhờ mua đồ.
- Tiên quyết: A1.8.
- Hoàn thành: hỏi/đọc giá đúng đến 100; dùng ce/cet/cette/ces; nói kế hoạch gần bằng aller + động từ nguyên mẫu.

**A1.10 — Tổng hợp A1 và tình huống thực tế**
- Mục tiêu: dùng nhiều kiến thức A1 trong tình huống thực: điền biểu mẫu, nhắn tin, gọi món, hỏi đường, giới thiệu.
- Từ vựng: thông tin cá nhân, biểu mẫu, từ dùng trong lớp; ôn lại 143 từ A1 hiện có đã gán cho A1.1–A1.9 (A1.10 không có từ hiện có riêng).
- Ngữ pháp: ôn G01–G33 (không thêm chủ điểm mới).
- Động từ: ôn toàn bộ động từ A1.
- Kỹ năng: 4 kỹ năng ở mức A1.
- Tiên quyết: A1.1–A1.9.
- Hoàn thành: bài kiểm tra tổng hợp A1 ≥ 80% (điều kiện chính); làm được 5/6 tình huống giao tiếp (xem mục 6) là khuyến nghị.

### Module A2

**A2.1 — Ngày thường và thói quen**
- Mục tiêu: kể một ngày thường, thói quen, tần suất.
- Từ vựng: thói quen, việc nhà, buổi trong ngày, trạng từ tần suất mở rộng.
- Ngữ pháp: G34, G35, G36.
- Động từ: -re (attendre, répondre, vendre), phản thân (se lever, se coucher…), prendre (ôn), dire, lire, écrire, sortir, partir.
- Kỹ năng: nghe kể một ngày; nói kể ngày của mình; đọc đoạn thói quen; viết 6–8 câu về ngày thường.
- Tiên quyết: A1.10.
- Hoàn thành: dùng đúng động từ phản thân; chia -re; kể thói quen có từ nối thời gian.

**A2.2 — Kể chuyện đã xảy ra (1): passé composé với avoir**
- Mục tiêu: kể việc đã làm hôm qua, tuần trước, cuối tuần.
- Từ vựng: biểu thức thời gian quá khứ, hoạt động, từ nối trình tự.
- Ngữ pháp: G37, G38, G39, G40.
- Động từ: participe passé của -er/-ir/-re và bất quy tắc thông dụng.
- Kỹ năng: nghe kể chuyện ngắn; nói kể cuối tuần; đọc tin nhắn kể chuyện; viết tin nhắn kể một hoạt động.
- Tiên quyết: A2.1.
- Hoàn thành: chia đúng passé composé với avoir cho 20 động từ thông dụng, kể 5–6 câu có hier/puis/ensuite.

**A2.3 — Du lịch và kỳ nghỉ: passé composé với être**
- Mục tiêu: kể chuyến đi, kỳ nghỉ, nơi đã đến.
- Từ vựng: du lịch, kỳ nghỉ, chuyến đi, di chuyển.
- Ngữ pháp: G41, G42 (cùng G40 ôn).
- Động từ: aller, venir, arriver, partir, entrer, sortir, rester, rentrer, passé récent venir de.
- Kỹ năng: nghe kể chuyến đi; nói kể kỳ nghỉ; đọc bưu thiếp; viết bưu thiếp 5–6 câu.
- Tiên quyết: A2.2.
- Hoàn thành: chọn đúng avoir/être, hòa hợp với chủ ngữ khi dùng être; kể được một kỳ nghỉ 6–8 câu.

**A2.4 — Sức khỏe và cơ thể**
- Mục tiêu: nói mình đau gì, đi khám, mua thuốc, hiểu lời dặn.
- Từ vựng: cơ thể, triệu chứng, khám bệnh, thuốc.
- Ngữ pháp: G43, G44, G45.
- Động từ: devoir, savoir, pouvoir (ôn), il faut; impératif.
- Kỹ năng: nghe lời dặn bác sĩ; nói mô tả triệu chứng; đọc hướng dẫn thuốc; viết tin nhắn xin nghỉ.
- Tiên quyết: A2.3.
- Hoàn thành: nói được "J'ai mal à…" đúng, dùng devoir/il faut, đưa/hiểu lời khuyên bằng mệnh lệnh.

**A2.5 — Nơi ở, mô tả và so sánh**
- Mục tiêu: mô tả nhà, khu phố; so sánh hai nơi/vật; nói ưu nhược điểm.
- Từ vựng: nhà ở mở rộng, nội thất, tính từ mô tả.
- Ngữ pháp: G46, G47.
- Động từ: être/avoir (ôn), habiter, louer, trouver.
- Kỹ năng: nghe mô tả nhà; nói so sánh; đọc tin rao thuê nhà; viết mô tả nhà ở 6–8 câu.
- Tiên quyết: A2.4.
- Hoàn thành: dùng plus/moins/aussi … que, meilleur đúng; đặt tính từ trước/sau danh từ đúng ở các tính từ thông dụng.

**A2.6 — Công việc và giao tiếp công sở**
- Mục tiêu: nói về công việc, lịch làm việc, gọi điện, viết email công việc ngắn.
- Từ vựng: văn phòng, cuộc họp, email, điện thoại, tuyển dụng.
- Ngữ pháp: G48, G49.
- Động từ: envoyer, recevoir, appeler, répondre, demander, vouloir, pouvoir, devoir.
- Kỹ năng: nghe tin nhắn thoại công việc; nói đặt lịch hẹn, trả lời điện thoại; đọc email công việc; viết email 6–8 câu.
- Tiên quyết: A2.5.
- Hoàn thành: dùng le/la/les/lui/leur thay thế cụm đã nhắc; viết email xin hẹn lịch đúng cấu trúc.

**A2.7 — Quá khứ mô tả: imparfait**
- Mục tiêu: nói thuở nhỏ, thói quen trong quá khứ, mô tả bối cảnh.
- Từ vựng: ký ức, thời tiết, thiên nhiên, cuộc sống ngày xưa.
- Ngữ pháp: G50, G51.
- Động từ: être, avoir, faire, habiter (imparfait).
- Kỹ năng: nghe kể chuyện tuổi thơ; nói về quá khứ; đọc đoạn hồi ký ngắn; viết 6–8 câu về tuổi thơ.
- Tiên quyết: A2.3.
- Hoàn thành: chia imparfait đúng; phân biệt đơn giản mô tả (imparfait) và sự kiện (passé composé).

**A2.8 — Kế hoạch, lời mời, tương lai**
- Mục tiêu: lên kế hoạch, mời, nhận lời/từ chối, nói điều kiện đơn giản.
- Từ vựng: kế hoạch, thời gian tương lai, lời mời, lịch sự.
- Ngữ pháp: G52, G53, G54 (ôn G33).
- Động từ: futur simple của être, avoir, aller, faire + vài động từ -er; vouloir/pouvoir (lịch sự).
- Kỹ năng: nghe lời mời; nói đề xuất và từ chối; đọc lịch trình; viết lời mời 5–6 câu.
- Tiên quyết: A2.7.
- Hoàn thành: dùng đúng futur proche và futur simple ở mức nhận biết/dùng thông dụng; nói câu "si + présent".

**A2.9 — Du lịch, dịch vụ, thông tin và tổng hợp A2**
- Mục tiêu: đặt phòng/vé, hỏi thông tin dịch vụ; tổng hợp A2.
- Từ vựng: dịch vụ, đặt chỗ, sự cố, thông tin du lịch.
- Ngữ pháp: G55, G56 (nhận biết), ôn G34–G54.
- Động từ: ôn toàn bộ A2.
- Kỹ năng: 4 kỹ năng ở mức A2.
- Tiên quyết: A2.1–A2.8.
- Hoàn thành: bài kiểm tra tổng hợp A2 ≥ 80% (điều kiện chính); làm được 6/8 tình huống giao tiếp A2 là khuyến nghị.


---

## 3. Chương trình từ vựng

### 3.1 Nguyên tắc
- **Chủ động (★)**: từ cần tự nói/viết được. **Nhận biết (○)**: từ chỉ cần hiểu khi đọc/nghe. **Mở rộng (◆)**: dành cho người học nhanh.
- Danh từ luôn học kèm mạo từ (le/la/l') và ghi giống. Danh từ chỉ nghề/người có hai dạng ghi dạng nam/nữ.
- **Ưu tiên cao** = nền tảng giao tiếp, học trước trong module; ưu tiên thường = học sau.
- Mỗi module dưới đây có hai phần: (a) **từ hiện có** trong `vocab.json` (150 từ) phù hợp module đó; (b) **từ cần bổ sung** (danh sách lõi). Dữ liệu nguồn không bị sửa.
- Từ đa nghĩa hoặc giống thay đổi nghĩa được ghi chú ở dưới; các nghĩa này mới được tự rà soát, chưa có người bản ngữ kiểm tra (xem 8.5).

### 3.2 Số lượng đề xuất
| | Mục tiêu | Đã có (đã gán module) | Cần bổ sung (ước tính) |
|---|---|---|---|
| A1 chủ động | ~300 | 139 | ~161 |
| A1 nhận biết | ~200 | 4 (université, pont, église, mairie) | ~196 |
| A2 (7 từ: hôpital + 6 từ thiên nhiên) | chủ động ~350, nhận biết ~250 | 7 (chưa phân loại ★/○) | ~593 |

Tổng số từ hiện có: **150** = A1 143 + A2 7. Phân bổ A1 theo module: A1.1 25 · A1.2 8 · A1.3 28 · A1.4 14 · A1.5 22 · A1.6 25 · A1.7 7 · A1.8 6 · A1.9 8 · A1.10 0 (= 143); A2.4 1 · A2.7 6 (= 7). Số lượng này khớp với `vocab.json` ở lần kiểm tra mục 3.5. Các con số mục tiêu/bổ sung chỉ là ước tính.

### 3.3 Từ vựng theo module (A1)

Cột chủ đề/ưu tiên được thể hiện bằng nhãn trong dấu ngoặc: (chủ đề · ưu tiên). **Cao** = ưu tiên cao.

**A1.1 — Chào hỏi và giới thiệu bản thân**
- Từ hiện có (25): bonjour, bonsoir, au revoir, à bientôt, bonne nuit, bonne journée, bienvenue, ça va, merci, s'il vous plaît, excusez-moi, pardon, oui, non, monsieur, madame, deux, trois, quatre, cinq, six, sept, huit, neuf, dix.
- Bổ sung (chào hỏi · Cao): salut (xin chào, thân mật); enchanté(e) (rất vui được gặp); comment (như thế nào); bien (tốt); très bien (rất tốt); mal (không tốt); de rien (không có gì); d'accord (đồng ý); bonne soirée (chúc buổi tối tốt lành); le prénom (tên riêng); le nom (họ/tên); la nationalité (quốc tịch); la langue (ngôn ngữ).
- Bổ sung (số · Cao): zéro (0); un/une (1); onze (11); douze (12); treize (13); quatorze (14); quinze (15); seize (16); dix-sept (17); dix-huit (18); dix-neuf (19); vingt (20).
- Bổ sung (trong lớp · ○): écoutez (hãy nghe); répétez (hãy lặp lại); regardez (hãy nhìn); lisez (hãy đọc); écrivez (hãy viết); ouvrez / fermez (hãy mở / đóng); la page (trang); le mot (từ); la phrase (câu); l'exercice (m) (bài tập); la question (câu hỏi); la réponse (câu trả lời).
- Bổ sung (chunk · Cao): je m'appelle…; comment tu t'appelles ? / comment vous appelez-vous ? ; comment ça s'écrit ? ; je ne comprends pas ; pouvez-vous répéter ? ; lentement (chậm).

**A1.2 — Con người, quốc tịch, nghề nghiệp**
- Từ hiện có (8): homme, femme, garçon, fille, ami, amie, pays, travail.
- Bổ sung (quốc gia · Cao): la France; le Vietnam; l'Angleterre (f); l'Allemagne (f); l'Espagne (f); l'Italie (f); la Chine; le Japon; le Canada; les États-Unis (m, số nhiều); ◆ la Corée du Sud; ◆ la Belgique; ◆ la Suisse.
- Bổ sung (quốc tịch, dạng nam/nữ · Cao): français / française; vietnamien / vietnamienne; anglais / anglaise; américain / américaine; chinois / chinoise; japonais / japonaise; allemand / allemande; espagnol / espagnole; italien / italienne; canadien / canadienne; ◆ coréen / coréenne; ○ belge; ○ suisse.
- Bổ sung (nghề · Cao): étudiant / étudiante; professeur (nam hoặc nữ; dạng nữ professeure cũng được dùng — chưa quyết định cách dạy; cần tự cân nhắc); médecin; infirmier / infirmière; ingénieur / ingénieure; avocat / avocate; employé / employée; serveur / serveuse; vendeur / vendeuse; cuisinier / cuisinière; directeur / directrice; comptable; journaliste; secrétaire.
- Bổ sung (khác · Cao): marié / mariée; célibataire; ici (ở đây); là (ở đó); le français; l'anglais; le vietnamien.

**A1.3 — Đồ vật xung quanh**
- Từ hiện có (28): livre, stylo, cahier, sac, table, chaise, porte, fenêtre, clé, téléphone, ordinateur, lampe, montre, photo, journal, lettre, bureau, rouge, bleu, vert, jaune, noir, blanc, grand, petit, chat, chien, fleur.
- Bổ sung (đồ lớp học/đồ dùng · Cao): le crayon (bút chì); la gomme (cục tẩy); la feuille (tờ giấy); le dictionnaire (từ điển); le tableau (bảng); le cartable (cặp sách); le miroir (gương); la boîte (hộp); le papier (giấy); le porte-monnaie (ví).
- Bổ sung (màu · Cao): gris / grise (xám); rose (hồng, không đổi); marron (nâu, không đổi); orange (cam, không đổi); violet / violette (tím); ○ beige.
- Bổ sung (tính từ đơn giản · Cao): beau / belle (đẹp); joli / jolie (xinh); nouveau / nouvelle (mới); vieux / vieille (cũ, già); bon / bonne (tốt, ngon); mauvais / mauvaise (xấu, dở); facile (dễ); difficile (khó); intéressant / intéressante (thú vị); cher / chère (đắt).

**A1.4 — Gia đình và nhà ở**
- Từ hiện có (14): famille, mère, père, frère, sœur, grand-père, grand-mère, maison, appartement, chambre, salon, cuisine, jardin, lit.
- Bổ sung (gia đình · Cao): le fils (con trai); la fille (con gái trong quan hệ gia đình; "cô bé/cô gái" khi nói về người — `vocab.json` hiện ghi "cô bé, con gái"); le mari (chồng); la femme ("vợ" khi đi với sở hữu: ma femme; "phụ nữ" khi nói chung: une femme — `vocab.json` đã ghi "người phụ nữ; vợ"); les parents (m, số nhiều: bố mẹ); l'enfant (m/f: đứa trẻ); le frère / la sœur (ôn); l'oncle (m); la tante; le cousin / la cousine; ◆ le neveu / la nièce.
- Bổ sung (tuổi · Cao): l'an (m) (năm tuổi); l'âge (m) (tuổi).
- Bổ sung (nhà ở · Cao): la salle de bains (phòng tắm); la salle à manger (phòng ăn); les toilettes (f, số nhiều); le balcon (ban công); le garage; la douche (vòi sen); l'étage (m) (tầng).

**A1.5 — Ăn uống**
- Từ hiện có (22): café, pain, fromage, pomme, lait, thé, jus, vin, fruit, eau, riz, viande, poisson, salade, soupe, gâteau, sucre, beurre, orange, banane, tomate, restaurant.
- Bổ sung (bữa ăn · Cao): le petit déjeuner (bữa sáng); le déjeuner (bữa trưa); le dîner (bữa tối); le repas (bữa ăn); la boisson (đồ uống); le menu (thực đơn); la carte (thực đơn, lưu ý đa nghĩa); l'addition (f) (hóa đơn).
- Bổ sung (đồ ăn · Cao): le poulet (gà); le jambon (giăm bông); l'œuf (m) (trứng); le yaourt (sữa chua); la glace (kem ăn; từ này còn có nghĩa "đá" (nước đá), "gương" và "kính/cửa kính" — ở A1 chỉ dạy nghĩa "kem"); le chocolat; la bière (bia); le sel (muối); le poivre (tiêu); la confiture (mứt); la pomme de terre (khoai tây); la carotte (cà rốt); le légume (rau củ); la frite (khoai tây chiên).
- Bổ sung (dụng cụ/lượng · Cao): le verre (ly); la tasse (tách); la bouteille (chai); l'assiette (f) (đĩa); un peu de (một chút); beaucoup de (nhiều); un kilo de (một ký); une bouteille de (một chai).
- Bổ sung (động từ/chunk · Cao): je voudrais… ; c'est combien ? ; l'addition, s'il vous plaît ; j'aime / je n'aime pas ; j'ai faim / j'ai soif.

**A1.6 — Thành phố và di chuyển**
- Từ hiện có (25): gare, rue, ville, voiture, train, avion, vélo, bus, bateau, aéroport, hôtel, musée, pharmacie, banque, poste, boulangerie, bibliothèque, école, village, billet, valise, ○ université, ○ pont, ○ église, ○ mairie.
- Bổ sung (thành phố · Cao): la place (quảng trường); l'avenue (f); le carrefour (ngã tư); le feu (rouge) (đèn giao thông); le centre-ville; le quartier (khu phố); le plan (bản đồ); la station de métro; l'arrêt de bus (m); le métro; le taxi; le café (quán, ôn).
- Bổ sung (phương hướng · Cao): tout droit (đi thẳng); à gauche (bên trái); à droite (bên phải); près de (gần); loin de (xa); en face de (đối diện); à côté de (bên cạnh); au coin de (ở góc).
- Bổ sung (động từ · Cao): tourner; traverser; continuer; ○ prendre le bus / le métro.
- Lưu ý dữ liệu: **la poste** (bưu điện, giống cái) khác **le poste** (chức vụ, chỗ làm; giống đực).

**A1.7 — Thời gian, ngày giờ, hỏi thông tin**
- Từ hiện có (7): lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche.
- Bổ sung (thời gian · Cao): l'heure (f) (giờ); la minute; midi (12h trưa); minuit (nửa đêm); le matin (buổi sáng); le soir (buổi tối); la nuit (đêm); l'après-midi (buổi chiều); le jour (ngày); la semaine (tuần); le mois (tháng); l'année (f) (năm); le week-end; aujourd'hui (hôm nay); demain (ngày mai); maintenant (bây giờ); tôt (sớm); tard (muộn); le rendez-vous (cuộc hẹn).
- Bổ sung (tháng · ○): janvier, février, mars, avril, mai, juin, juillet, août, septembre, octobre, novembre, décembre.
- Bổ sung (từ để hỏi · Cao): qui (ai); que / qu'est-ce que (cái gì); où (ở đâu); quand (khi nào); comment (thế nào); combien (bao nhiêu); pourquoi (tại sao); parce que (bởi vì); quel / quelle (nào).
- Bổ sung (khác · Cao): et (và); ou (hoặc); mais (nhưng); avec (với); sans (không có).

**A1.8 — Sở thích và hoạt động**
- Từ hiện có (6): cinéma, parc, plage, montagne, radio, télévision.
- Bổ sung (hoạt động · Cao): le sport; la musique; le film; le football; le tennis; la natation (bơi); la danse; la promenade (đi dạo); le voyage; les vacances (f, số nhiều); la fête (bữa tiệc); le concert; le jeu (trò chơi); la lecture (việc đọc sách).
- Bổ sung (trạng từ · Cao): souvent (thường); toujours (luôn luôn); parfois (thỉnh thoảng); rarement (hiếm khi); jamais (không bao giờ); beaucoup (nhiều); un peu (một chút); très (rất); assez (khá); trop (quá).
- Bổ sung (động từ · Cao): aimer; adorer (rất thích); détester (ghét); jouer; faire du sport; regarder la télévision; écouter de la musique; se promener (nhận biết ○).

**A1.9 — Mua sắm, quần áo, giá cả**
- Từ hiện có (8): magasin, supermarché, marché, chapeau, chemise, chaussure, pantalon, manteau.
- Bổ sung (quần áo · Cao): la robe (váy liền); la jupe (váy); le pull (áo len); la veste; le tee-shirt; les chaussettes (f); ○ le jean; ○ le short.
- Bổ sung (mua sắm · Cao): le prix (giá); l'euro (m); la caisse (quầy tính tiền); la taille (cỡ); la couleur (màu); l'argent (m) (tiền); cher / chère (đắt); bon marché (rẻ, không đổi); ○ la carte bancaire; ○ le reçu.
- Bổ sung (số 21–100 · Cao): vingt et un; vingt-deux…; trente; quarante; cinquante; soixante; soixante-dix; quatre-vingts; quatre-vingt-dix; cent.
- Bổ sung (động từ · Cao): acheter; coûter; payer; essayer; chercher; vendre (nhận biết ○); regarder.

**A1.10 — Tổng hợp A1 và tình huống thực tế**
- Từ hiện có: 0 từ gán riêng cho module này (143 từ A1 hiện có thuộc A1.1–A1.9 và chỉ được ôn lại ở đây).
- Bổ sung (biểu mẫu · Cao): la date de naissance (ngày sinh); l'adresse (f); le numéro de téléphone; l'e-mail (m); la signature; la profession; le nom de famille (họ); ○ le code postal.
- Bổ sung (nhắn tin · Cao): le message; l'invitation (f); la réponse; l'information (f).

### 3.4 Từ vựng theo module (A2)
Danh sách lõi, mỗi module khoảng 18–25 từ ưu tiên cao; phần còn lại sẽ mở rộng theo chủ đề khi triển khai (ước tính tổng A2 chủ động ~350).

**A2.1 — Ngày thường và thói quen**
- Bổ sung (thói quen · Cao): la journée (cả ngày); la soirée (khoảng thời gian buổi tối, từ chiều muộn đến đêm; cũng là "buổi tiệc buổi tối" — không phải "bữa tối", bữa tối là le dîner); le réveil (đồng hồ báo thức); le ménage (việc nhà); les courses (f, số nhiều: đi chợ); la lessive (giặt giũ); le métro (ôn).
- Bổ sung (trạng từ · Cao): d'habitude (thường lệ); chaque jour (mỗi ngày); déjà (đã); encore (vẫn); d'abord (đầu tiên); ensuite (sau đó); puis (rồi); enfin (cuối cùng).
- Bổ sung (động từ · Cao): se réveiller; se lever; se laver; s'habiller; se coucher; se reposer; attendre; répondre; vendre; entendre; dormir; sortir; partir; lire; écrire; dire.

**A2.2 — Kể chuyện đã xảy ra (1)**
- Bổ sung (thời gian quá khứ · Cao): hier (hôm qua); avant-hier; ce matin; ce week-end; la semaine dernière; le mois dernier; l'année dernière; il y a deux jours; pendant (trong suốt); depuis (từ khi); pas encore; jamais (đã bao giờ).
- Bổ sung (sự kiện · Cao): la visite; le cadeau; le match; la soirée; la réunion; le dîner; ◆ le mariage.
- Bổ sung (động từ · Cao): participe passé: mangé, parlé, fini, attendu, eu, été, fait, pris, vu, dit, écrit, lu, voulu, pu, dû, bu, mis.

**A2.3 — Du lịch và kỳ nghỉ**
- Bổ sung (du lịch · Cao): le voyage; les vacances; la réservation; le passeport; la douane (hải quan); le vol (chuyến bay); le trajet; le séjour; la carte postale; l'auberge (f); le camping; ○ la frontière.
- Bổ sung (động từ · Cao): partir; arriver; rentrer; visiter; voyager; rester; monter; descendre; tomber (nhận biết ○); naître (○).
- Bổ sung (khác · Cao): en voiture / en train / en avion; à pied; il y a deux jours; venir de.

**A2.4 — Sức khỏe và cơ thể**
- Bổ sung (cơ thể · Cao): la tête; le visage; l'œil (m) / les yeux (số nhiều bất quy tắc); le nez; la bouche; la dent; la main; le bras; la jambe; le pied; le dos; le ventre; le cœur; la gorge.
- Từ hiện có (1): hôpital.
- Bổ sung (sức khỏe · Cao): le médecin; le docteur; le médicament; l'ordonnance (f); la fièvre; la toux; le rhume; la douleur; la santé; malade; fatigué / fatiguée; en forme (khỏe); les urgences (f).
- Bổ sung (cụm · Cao): j'ai mal à la tête / au dos / aux dents ; j'ai de la fièvre ; il faut se reposer ; prenez ce médicament.

**A2.5 — Nơi ở, mô tả và so sánh**
- Bổ sung (nhà ở · Cao): le loyer (tiền thuê); l'immeuble (m); l'étage (m); l'ascenseur (m); l'escalier (m); le voisin / la voisine; le meuble; le canapé; l'armoire (f); le frigo; la machine à laver; ○ le chauffage.
- Bổ sung (tính từ · Cao): calme; bruyant (ồn); lumineux / lumineuse (sáng); neuf / neuve (mới); propre; sale; confortable; spacieux / spacieuse; moderne; ancien / ancienne.
- Bổ sung (so sánh · Cao): plus … que; moins … que; aussi … que; meilleur(e); mieux; le plus; le moins.

**A2.6 — Công việc và giao tiếp công sở**
- Bổ sung (công sở · Cao): la réunion; l'entreprise (f); le collègue / la collègue; le chef / la cheffe; le patron / la patronne; le client / la cliente; le contrat; le salaire; l'horaire (m); le dossier; le projet; la tâche; le rendez-vous (ôn); le congé; ○ le télétravail.
- Bổ sung (tuyển dụng · Cao): l'emploi (m); l'offre d'emploi (f); le CV; l'entretien (m); le stage; la formation; l'expérience (f).
- Bổ sung (giao tiếp · Cao): l'e-mail (m); l'appel (m); le message; la pièce jointe (tệp đính kèm); cordialement; bonjour madame, monsieur.
- Bổ sung (động từ · Cao): envoyer; recevoir; appeler; répondre; demander; joindre; confirmer; reporter (dời lịch); annuler.

**A2.7 — Quá khứ mô tả: imparfait**
- Bổ sung (ký ức · Cao): l'enfance (f); le souvenir; la campagne (nông thôn); autrefois (ngày xưa); avant (trước đây); à cette époque; quand j'étais petit(e).
- Bổ sung (thời tiết · Cao): le temps (thời tiết); la pluie; le vent; la neige; il pleut; il neige; il fait beau / chaud / froid; ○ le nuage; ○ l'orage (m).
- Từ hiện có (6): arbre, ciel, soleil, lune, mer, rivière.
- Bổ sung (khác · Cao): l'histoire (f); la vie; le château (○).

**A2.8 — Kế hoạch, lời mời, tương lai**
- Bổ sung (kế hoạch · Cao): le projet; le plan; l'invitation (f); la proposition; le programme; l'idée (f); l'avenir (m).
- Bổ sung (thời gian tương lai · Cao): demain; après-demain; bientôt; la semaine prochaine; le mois prochain; l'année prochaine; plus tard.
- Bổ sung (thái độ · Cao): peut-être; sûrement; d'accord; pourquoi pas ? ; avoir envie de; espérer; prévoir; hésiter (○).

**A2.9 — Du lịch, dịch vụ, thông tin và tổng hợp A2**
- Bổ sung (dịch vụ · Cao): l'information (f); l'office de tourisme (m); le tarif; l'horaire (m); le retard; la panne (hỏng, trục trặc); le guichet (quầy vé); la sortie; l'entrée (f); la direction (hướng đi); la réclamation (○); l'annulation (f) (○).
- Bổ sung (cụm · Cao): je voudrais réserver ; est-ce qu'il y a… ? ; à quelle heure… ? ; c'est complet.
- Ôn toàn bộ từ vựng A2.

### 3.5 Kiểm tra việc gán 150 từ hiện có
Mọi từ trong `vocab.json` được gán đúng một module ở các mục 3.3–3.4. Các từ đặc biệt:
- Nhận biết (○) ở A1.6: université, pont, église, mairie.
- Ở A2.7: arbre, ciel, soleil, lune, mer, rivière.
- Số đếm deux–dix xếp ở A1.1, cùng với zéro, un, onze–vingt cần bổ sung.

---

## 4. Chương trình ngữ pháp

Thứ tự G01 → G56 là thứ tự dạy. Mỗi mục có: cấp độ · module giới thiệu · tiên quyết · mức (**bắt buộc** / **mở rộng** / **nhận biết**).
Đã có trong ứng dụng: G02 (être, hiện tại) và một phần G05/G10 (giống danh từ và mạo từ) trong `grammar.json`.

### 4.1 Ngữ pháp A1 (G01–G33)

**G01 · Đại từ chủ ngữ và tu/vous** — A1 · A1.1 · tiên quyết: không · bắt buộc
- Giải thích: je, tu, il/elle/on, nous, vous, ils/elles. *tu* dùng với bạn bè, người nhà, trẻ em; *vous* dùng với người lạ, người lớn tuổi, cấp trên hoặc khi nói với nhiều người. *on* trong lời nói thường có nghĩa "chúng ta".
- Ví dụ: Tu es étudiant ? — Non, je suis professeur. / Vous êtes madame Martin ? — Oui, c'est moi.
- Lỗi thường gặp: tiếng Việt có hệ đại từ phức tạp theo vai vế nên hay dùng tu/vous lẫn lộn; quên *j'* trước nguyên âm.

**G02 · être (hiện tại)** — A1 · A1.1 · tiên quyết: G01 · bắt buộc
- Giải thích: je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont. Dùng để nêu danh tính, nghề, quốc tịch, tính chất, vị trí.
- Ví dụ: Je suis vietnamienne. / Nous sommes à la gare.
- Lỗi thường gặp: thêm "là" không cần thiết trước tính từ chỉ trạng thái, hoặc bỏ être vì tiếng Việt không có động từ liên kết bắt buộc.

**G03 · s'appeler và giới thiệu** — A1 · A1.1 · tiên quyết: G01, G02 · bắt buộc
- Giải thích: học như cụm cố định trước: je m'appelle, tu t'appelles, il/elle s'appelle. Chi tiết động từ phản thân học ở G35.
- Ví dụ: Je m'appelle Lan. / Comment tu t'appelles ?
- Lỗi thường gặp: dịch từng chữ thành "Je suis appelle"; bỏ đại từ me/te/se.

**G04 · Câu hỏi bằng ngữ điệu và comment** — A1 · A1.1 · tiên quyết: G01 · bắt buộc
- Giải thích: câu hỏi có/không được tạo bằng cách lên giọng ở cuối câu. Từ hỏi comment dùng để hỏi "như thế nào".
- Ví dụ: Tu habites à Paris ? / Comment allez-vous ?
- Lỗi thường gặp: không lên giọng nên câu nghe như câu khẳng định.

**G05 · Giống của danh từ và un/une** — A1 · A1.2 · tiên quyết: G02 · bắt buộc
- Giải thích: mọi danh từ là giống đực (un) hoặc giống cái (une). Phải học danh từ kèm mạo từ. Có khuynh hướng (không tuyệt đối): -tion, -té thường giống cái; -ment thường giống đực, có ngoại lệ.
- Ví dụ: C'est un livre. C'est une table.
- Lỗi thường gặp: tiếng Việt không có giống nên quên mạo từ hoặc đoán giống; nên học "un livre", không học "livre" đơn lẻ.

**G06 · Tính từ quốc tịch: giống** — A1 · A1.2 · tiên quyết: G05 · bắt buộc
- Giải thích: giống cái thường thêm -e; -ien → -ienne; -ais → -aise; -an → -ane. Tính từ quốc tịch không viết hoa.
- Ví dụ: Il est vietnamien. Elle est vietnamienne. / Elle est française.
- Lỗi thường gặp: không đổi giống theo chủ ngữ; viết hoa tính từ.

**G07 · c'est / il est** — A1 · A1.2 · tiên quyết: G02, G05 · bắt buộc
- Giải thích: *c'est* + mạo từ + danh từ để nhận dạng sự vật hoặc người; *il/elle est* + nghề/quốc tịch (không mạo từ) để nói người đó là ai/nghề gì.
- Ví dụ: C'est un médecin. / Il est médecin. / C'est un ami.
- Lỗi thường gặp: thêm un/une sau il est khi nói nghề ("Il est un médecin" không chuẩn); dùng ce thay cho c'est.

**G08 · Động từ nhóm -er (hiện tại)** — A1 · A1.2 · tiên quyết: G01 · bắt buộc
- Giải thích: bỏ -er, thêm -e, -es, -e, -ons, -ez, -ent. Đọc giống nhau ở je/tu/il/ils (-e, -es, -ent không đọc ra).
- Ví dụ: J'habite à Hanoï. / Nous parlons français. / Ils travaillent à Lyon.
- Lỗi thường gặp: thêm -s ở ngôi je; quên chia vì tiếng Việt không chia động từ; đọc -ent ở ngôi ils.

**G09 · avoir (hiện tại)** — A1 · A1.3 · tiên quyết: G01 · bắt buộc
- Giải thích: j'ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont. Dùng để nói sở hữu, tuổi (avoir … ans), cảm giác (avoir faim, avoir soif).
- Ví dụ: J'ai un chat. / Elle a vingt-cinq ans.
- Lỗi thường gặp: nói tuổi bằng être ("je suis 20 ans"); nhầm j'ai /ʒe/ với je.

**G10 · Mạo từ xác định le/la/l'/les** — A1 · A1.3 · tiên quyết: G05 · bắt buộc
- Giải thích: le (đực), la (cái), l' (trước nguyên âm hoặc h câm), les (số nhiều). Dùng khi nói về vật cụ thể đã biết hoặc khái quát.
- Ví dụ: Le livre est sur la table. / L'ami de Paul est ici.
- Lỗi thường gặp: bỏ mạo từ; dùng le/la trước từ bắt đầu bằng nguyên âm thay vì l'.

**G11 · Số nhiều của danh từ và des** — A1 · A1.3 · tiên quyết: G10 · bắt buộc
- Giải thích: thường thêm -s (không đọc); -eau → -eaux; -al → -aux; danh từ kết thúc -s, -x, -z không đổi. Số nhiều của un/une là des; của le/la là les.
- Ví dụ: des livres / les gâteaux / les journaux / un pays → des pays.
- Lỗi thường gặp: đọc -s cuối từ; quên đổi mạo từ; quên liên kết (liaison) ở các nhóm như les amis.

**G12 · il y a, voici, voilà** — A1 · A1.3 · tiên quyết: G09 · bắt buộc
- Giải thích: *il y a* = "có" (nói về sự tồn tại); *voici/voilà* = "đây là/đó là" (chỉ vào). Không dùng avoir để dịch "có" khi nói sự tồn tại.
- Ví dụ: Il y a un livre sur la table. / Voici ma sœur.
- Lỗi thường gặp: dịch "có" thành avoir ("Je ai…" sai) hoặc thành "est".

**G13 · Tính từ: vị trí và hòa hợp** — A1 · A1.3 · tiên quyết: G06, G11 · bắt buộc
- Giải thích: phần lớn tính từ đứng sau danh từ và hòa hợp giống, số. Tính từ kết thúc bằng -e không đổi giống (rouge). Một số màu không đổi (orange, marron).
- Ví dụ: un stylo bleu / une table bleue / des livres rouges.
- Lỗi thường gặp: quên hòa hợp vì tiếng Việt không biến đổi; đặt tính từ trước danh từ theo cấu trúc tiếng Anh.

**G14 · Tính từ sở hữu** — A1 · A1.4 · tiên quyết: G05, G09 · bắt buộc
- Giải thích: mon/ma/mes, ton/ta/tes, son/sa/ses, notre/nos, votre/vos, leur/leurs. Chọn theo **giống và số của vật được sở hữu**, không theo giống người sở hữu. Trước danh từ giống cái bắt đầu bằng nguyên âm dùng mon/ton/son: mon amie.
- Ví dụ: C'est ma mère. / Voici mon ami. / Son frère s'appelle Paul (anh/em của anh ấy hoặc cô ấy).
- Lỗi thường gặp: chọn son/sa theo giống người sở hữu; nhầm ma/mon trước nguyên âm.

**G15 · Phủ định ne … pas và pas de** — A1 · A1.4 · tiên quyết: G08, G09 · bắt buộc
- Giải thích: ne … pas bao quanh động từ đã chia; ne → n' trước nguyên âm. Sau phủ định, un/une/des/du/de la đổi thành de/d'.
- Ví dụ: Je ne parle pas chinois. / Je n'ai pas de frère. / Elle n'a pas d'ordinateur.
- Lỗi thường gặp: chỉ dùng pas (quên ne); dịch "không" bằng một từ; giữ nguyên un/une sau phủ định.

**G16 · Số đếm 0–20 và nói tuổi** — A1 · A1.1 (số), A1.4 (tuổi) · tiên quyết: G09 · bắt buộc
- Giải thích: học số 0–20 trong A1.1, nói tuổi bằng avoir … ans trong A1.4.
- Ví dụ: J'ai dix-huit ans.
- Lỗi thường gặp: phát âm số cuối câu/trước danh từ (six, huit, dix đọc khác nhau); nói tuổi bằng être.

**G17 · Mạo từ bộ phận du/de la/de l'/des** — A1 · A1.5 · tiên quyết: G10, G15 · bắt buộc
- Giải thích: dùng khi nói về một lượng không xác định của chất/khái niệm không đếm được. Sau phủ định hoặc lượng dùng de.
- Ví dụ: Je mange du pain. / Elle boit de l'eau. / Je ne bois pas de café.
- Lỗi thường gặp: dùng un/le thay du/de la; quên đổi thành de sau phủ định; nhầm với aimer (dùng le/la/les): J'aime le café.

**G18 · vouloir và je voudrais** — A1 · A1.5 · tiên quyết: G08 · bắt buộc
- Giải thích: veux, veux, veut, voulons, voulez, veulent. *Je voudrais* là cách nói lịch sự khi gọi món/xin điều gì.
- Ví dụ: Je voudrais un café, s'il vous plaît. / Tu veux un thé ?
- Lỗi thường gặp: dùng *je veux* với người lạ nghe thô; chia sai ngôi vouloir.

**G19 · prendre và boire (hiện tại)** — A1 · A1.5 · tiên quyết: G08 · bắt buộc
- Giải thích: prends, prends, prend, prenons, prenez, prennent; bois, bois, boit, buvons, buvez, boivent. Cùng họ prendre: apprendre, comprendre.
- Ví dụ: Je prends un thé. / Nous buvons de l'eau. / Je ne comprends pas.
- Lỗi thường gặp: nhầm prend/prennent; quên n gấp đôi ở ils prennent.

**G20 · aller và các giới từ à/au/à la/aux** — A1 · A1.6 · tiên quyết: G10 · bắt buộc
- Giải thích: vais, vas, va, allons, allez, vont. à + le = au, à + les = aux; à la / à l' không đổi.
- Ví dụ: Je vais à la gare. / Nous allons au cinéma. / Il va aux États-Unis.
- Lỗi thường gặp: viết "à le", "à les"; dùng être thay aller để nói "đi".

**G21 · Giới từ nơi chốn và chez** — A1 · A1.6 · tiên quyết: G10, G20 · bắt buộc
- Giải thích: dans, sur, sous, devant, derrière, à côté de, près de, loin de, en face de. de + le = du, de + les = des. *chez* + người/nghề = đến nhà/chỗ của.
- Ví dụ: Le chat est sous la table. / La banque est à côté du parc. / Je vais chez le médecin.
- Lỗi thường gặp: viết "de le"; nhầm dans/à; dùng à thay chez khi đi đến nhà ai.

**G22 · Quốc gia: en/au/aux và venir de** — A1 · A1.6 · tiên quyết: G05, G20 · bắt buộc
- Giải thích: en + nước giống cái/bắt đầu nguyên âm; au + nước giống đực; aux + nước số nhiều. venir: viens, viens, vient, venons, venez, viennent; venir de + nước (de/du/des).
- Ví dụ: J'habite en France. / Elle habite au Vietnam. / Je viens du Vietnam. / Il vient de France.
- Lỗi thường gặp: dùng à thay en/au trước tên nước; quên giống của tên nước.

**G23 · Từ để hỏi** — A1 · A1.7 · tiên quyết: G04 · bắt buộc
- Giải thích: où, quand, comment, combien, pourquoi/parce que, qui, qu'est-ce que, quel/quelle (hòa hợp với danh từ), est-ce que + câu khẳng định.
- Ví dụ: Où est-ce que tu habites ? / Quand tu travailles ? / Combien ça coûte ? / Quelle heure est-il ?
- Lỗi thường gặp: đặt từ hỏi cuối câu theo thói quen tiếng Việt (chấp nhận được trong văn nói thân mật, nhưng cần học thêm cấu trúc chuẩn); nhầm quel và qu'est-ce que.

**G24 · Nói giờ** — A1 · A1.7 · tiên quyết: G16 · bắt buộc
- Giải thích: Il est + số + heure(s). et quart, et demie, moins le quart; midi, minuit. à + giờ để nói thời điểm sự việc.
- Ví dụ: Il est huit heures et demie. / Je travaille à neuf heures. / Il est midi.
- Lỗi thường gặp: nhầm il est (giờ hiện tại) và à (lúc nào); quên s ở heures.

**G25 · Thứ, ngày và thời điểm** — A1 · A1.7 · tiên quyết: G10 · bắt buộc
- Giải thích: **lundi** (không mạo từ) = vào một thứ Hai cụ thể; **le lundi** = vào mọi thứ Hai. en + tháng; le + số + tháng.
- Ví dụ: Lundi, je travaille. / Le lundi, je travaille. / Le 14 juillet.
- Lỗi thường gặp: viết hoa tên thứ/tháng (trong tiếng Pháp viết thường); nhầm lundi với le lundi.

**G26 · Từ nối cơ bản** — A1 · A1.7 · tiên quyết: không · bắt buộc
- Giải thích: et, ou, mais, parce que (ngữ cảnh trả lời "tại sao"), avec, sans.
- Ví dụ: Je ne sors pas parce que je suis fatigué. / Un café ou un thé ?
- Lỗi thường gặp: nhầm pourquoi (hỏi) và parce que (trả lời); quên rút gọn thành qu' khi cần (parce qu'il…).

**G27 · Động từ nhóm -ir (finir, choisir)** — A1 · A1.8 · tiên quyết: G08 · bắt buộc
- Giải thích: bỏ -ir, thêm -is, -is, -it, -issons, -issez, -issent.
- Ví dụ: Je finis à six heures. / Nous choisissons un film.
- Lỗi thường gặp: quên -iss- ở số nhiều; nhầm với các động từ -ir bất quy tắc (partir, dormir, sortir) học ở A2.

**G28 · faire, jouer, aimer** — A1 · A1.8 · tiên quyết: G10, G17 · bắt buộc
- Giải thích: fais, fais, fait, faisons, faites, font. faire du / de la / des + hoạt động; jouer au + môn thể thao, jouer du/de la + nhạc cụ; aimer + le/la/les hoặc động từ nguyên mẫu.
- Ví dụ: Je fais du sport. / Il joue au football. / Elle joue du piano. / J'aime le café. / J'aime lire.
- Lỗi thường gặp: dùng du/un sau aimer thay vì le/la/les; nhầm jouer à và jouer de.

**G29 · Trạng từ tần suất và mức độ** — A1 · A1.8 · tiên quyết: G08 · bắt buộc
- Giải thích: toujours, souvent, parfois, rarement, ne … jamais; très (trước tính từ/trạng từ), beaucoup (sau động từ), un peu, assez.
- Ví dụ: Je vais souvent au cinéma. / Il est très grand. / Je mange beaucoup. / Je ne vais jamais à la plage.
- Lỗi thường gặp: "très beaucoup"; "Je mange très"; quên ne với jamais.

**G30 · Tính từ chỉ định ce/cet/cette/ces** — A1 · A1.9 · tiên quyết: G10, G13 · bắt buộc
- Giải thích: ce (đực), cet (đực trước nguyên âm/h câm), cette (cái), ces (số nhiều).
- Ví dụ: ce livre / cet hôtel / cette robe / ces chaussures.
- Lỗi thường gặp: dùng ce trước nguyên âm; dùng một dạng cho cả giống đực và cái.

**G31 · pouvoir (hiện tại)** — A1 · A1.9 · tiên quyết: G08 · bắt buộc
- Giải thích: peux, peux, peut, pouvons, pouvez, peuvent. Xin phép, nhờ vả: Je peux … ? Pouvez-vous … ?
- Ví dụ: Je peux essayer ? / Pouvez-vous répéter, s'il vous plaît ?
- Lỗi thường gặp: chia sai vì không quen nguyên âm đổi (peux/peut); chưa dùng được cấu trúc lịch sự.

**G32 · Số 21–100 và giá tiền** — A1 · A1.9 · tiên quyết: G16 · bắt buộc
- Giải thích: vingt et un, vingt-deux …, trente, quarante, cinquante, soixante, soixante-dix (60+10), quatre-vingts (4×20), quatre-vingt-dix (4×20+10), cent.
- Ví dụ: Ça coûte vingt-cinq euros. / Combien ça coûte ? — Soixante-dix euros.
- Lỗi thường gặp: nhầm hệ đếm 70–99 (dùng cơ số 20); quên dấu gạch nối.

**G33 · Futur proche** — A1 · A1.9 · tiên quyết: G20, G08 · bắt buộc (xem mục 8: điểm chưa chắc chắn)
- Giải thích: aller (chia) + động từ nguyên mẫu để nói điều sắp làm.
- Ví dụ: Je vais acheter une robe. / Nous allons visiter le musée demain. / Elle ne va pas venir.
- Lỗi thường gặp: chia cả hai động từ; đặt ne … pas sai vị trí (ne va pas venir).

### 4.2 Ngữ pháp A2 (G34–G56)

**G34 · Động từ nhóm -re (attendre, répondre, vendre)** — A2 · A2.1 · tiên quyết: G08, G27 · bắt buộc
- Giải thích: bỏ -re, thêm -s, -s, —, -ons, -ez, -ent. Ngôi il/elle không có đuôi.
- Ví dụ: J'attends le bus. / Il répond à l'e-mail.
- Lỗi thường gặp: thêm -t ở ngôi il; quên đuôi ở ngôi nous/vous.

**G35 · Động từ phản thân** — A2 · A2.1 · tiên quyết: G08, G03 · bắt buộc
- Giải thích: đại từ phản thân me/te/se/nous/vous/se đứng trước động từ: se lever, se coucher, se laver, s'habiller, se réveiller.
- Ví dụ: Je me lève à sept heures. / Nous nous couchons tard.
- Lỗi thường gặp: bỏ đại từ phản thân ("Je lève"); chọn đại từ sai ngôi.

**G36 · Một số động từ bất quy tắc thường gặp** — A2 · A2.1 (rải rác A2.4) · tiên quyết: G19 · bắt buộc
- Giải thích: dire (dis, dis, dit, disons, dites, disent); lire (lis, lis, lit, lisons, lisez, lisent); écrire (écris, écris, écrit, écrivons, écrivez, écrivent); voir; sortir, partir, dormir (je sors, je pars, je dors…).
- Ví dụ: Je lis le journal. / Il part à huit heures. / Nous écrivons un e-mail.
- Lỗi thường gặp: chia theo quy tắc -er; quên đổi gốc ở số nhiều.

**G37 · Passé composé với avoir** — A2 · A2.2 · tiên quyết: G09, G08, G27, G34 · bắt buộc
- Giải thích: avoir (hiện tại) + participe passé. -er → -é, -ir → -i, -re → -u. Bất quy tắc thông dụng: eu, été, fait, pris, vu, dit, écrit, lu, voulu, pu, dû, bu, mis.
- Ví dụ: J'ai parlé avec Paul. / Il a fini à six heures. / Nous avons pris le train.
- Lỗi thường gặp: dùng hiện tại + hier ("Hier, je mange"); sai participe bất quy tắc; chia sai avoir.

**G38 · Phủ định và trạng từ trong passé composé** — A2 · A2.2 · tiên quyết: G15, G37 · bắt buộc
- Giải thích: ne … pas bao quanh trợ động từ; trạng từ ngắn đứng giữa trợ động từ và participe.
- Ví dụ: Je n'ai pas mangé. / Elle n'a jamais voyagé. / J'ai déjà mangé. / Il a bien dormi.
- Lỗi thường gặp: đặt pas sau participe; đặt déjà ở cuối câu.

**G39 · Từ nối trình tự và logic** — A2 · A2.2 · tiên quyết: G26 · bắt buộc
- Giải thích: d'abord, ensuite, puis, enfin (thứ tự); alors, donc (hệ quả); mais (đối lập); parce que.
- Ví dụ: D'abord, j'ai mangé, puis je suis sorti. / Il pleut, donc je reste à la maison.
- Lỗi thường gặp: dùng et liên tục cho mọi liên kết; nhầm donc và alors.

**G40 · Biểu thức thời gian quá khứ, depuis và pendant** — A2 · A2.2 · tiên quyết: G37 · bắt buộc
- Giải thích: hier, avant-hier, la semaine dernière, il y a + khoảng thời gian (cách đây), en + năm. depuis + mốc/khoảng thời gian cho hành động còn tiếp diễn (hiện tại); pendant = trong suốt khoảng thời gian.
- Ví dụ: Il y a deux jours, j'ai visité Lyon. / J'habite à Paris depuis 2020. / J'ai travaillé pendant trois heures.
- Lỗi thường gặp: dùng depuis với passé composé khi hành động còn tiếp diễn; nhầm il y a (cách đây) và il y a (có).

**G41 · Passé composé với être** — A2 · A2.3 · tiên quyết: G37, G02 · bắt buộc
- Giải thích: nhiều động từ chuyển động/thay đổi trạng thái (aller, venir, arriver, partir, entrer, rester, tomber, naître, mourir…) và mọi động từ phản thân dùng être; participe hòa hợp với chủ ngữ.
- Động từ có thể dùng avoir hoặc être — sortir, monter, descendre, rentrer, retourner: thường dùng **être** khi *không có tân ngữ trực tiếp* (nghĩa "đi ra, đi lên, đi xuống, về, quay lại"), thường dùng **avoir** khi *có tân ngữ trực tiếp* (nghĩa "lấy ra, mang lên, mang xuống, đưa vào…"). Đây là hướng dẫn thông thường cho người mới học, không phải quy tắc tuyệt đối; còn có ngoại lệ và nghĩa đặc biệt, nên tra từ điển khi nghi ngờ.
  - Il est sorti hier soir. / Il a sorti son téléphone.
  - Elle est montée au deuxième étage. / Elle a monté la valise.
  - Nous sommes descendus du bus. / Nous avons descendu les sacs.
  - Je suis rentré(e) tard. / J'ai rentré la voiture au garage.
  - Ils sont retournés à Paris. / Elle a retourné la carte.
  - Lưu ý: ở A2, các ví dụ ưu tiên dạng **être** (nghĩa chuyển động); dạng **avoir** chỉ giới thiệu như nhận biết, chưa chấm lỗi.
- Ví dụ: Elle est allée à Paris. / Ils sont arrivés hier. / Je me suis levé(e) tôt.
- Lỗi thường gặp: dùng avoir cho động từ chuyển động (nghĩa không tân ngữ); quên hòa hợp (-e, -s, -es); nhầm khi động từ có thể dùng cả hai (sortir, monter, descendre, rentrer, retourner).

**G42 · Passé récent (venir de + động từ nguyên mẫu)** — A2 · A2.3 · tiên quyết: G22, G08 · bắt buộc
- Giải thích: venir (chia) + de + nguyên mẫu để nói việc vừa xảy ra.
- Ví dụ: Je viens de manger. / Elle vient d'arriver.
- Lỗi thường gặp: nhầm với futur proche (aller); quên d' trước nguyên âm.

**G43 · devoir, savoir và il faut** — A2 · A2.4 · tiên quyết: G18, G31 · bắt buộc
- Giải thích: devoir (dois, dois, doit, devons, devez, doivent) = phải, nên; savoir (sais, sais, sait, savons, savez, savent) = biết cách; il faut + nguyên mẫu = cần phải (nói chung).
- Ví dụ: Je dois travailler. / Je sais nager. / Il faut boire de l'eau.
- Lỗi thường gặp: nhầm savoir (biết cách làm) với connaître; dùng il faut que + mệnh đề (subjonctif, ngoài phạm vi A2).

**G44 · Mệnh lệnh (impératif)** — A2 · A2.4 · tiên quyết: G08, G35 · bắt buộc
- Giải thích: dùng dạng tu/nous/vous không có đại từ chủ ngữ. Với -er, bỏ -s ở tu. Phủ định: ne … pas bao quanh động từ. Với phản thân khẳng định: reposez-vous, repose-toi.
- Ví dụ: Regarde ! / Prenez ce médicament. / Ne mangez pas trop. / Repose-toi.
- Lỗi thường gặp: thêm -s ở tu với -er (Parles !); quên đổi đại từ phản thân (toi, vous).

**G45 · avoir mal à và biểu đạt sức khỏe** — A2 · A2.4 · tiên quyết: G20, G09 · bắt buộc
- Giải thích: avoir mal à + bộ phận cơ thể (à la, au, à l', aux). Còn dùng avoir de la fièvre, être malade, ça fait mal.
- Ví dụ: J'ai mal à la tête. / Il a mal au dos. / Elle a de la fièvre.
- Lỗi thường gặp: dịch sát tiếng Việt "đau đầu" thành "mal tête"; bỏ à.

**G46 · So sánh** — A2 · A2.5 · tiên quyết: G13 · bắt buộc
- Giải thích: plus/moins/aussi + tính từ/trạng từ + que. Tính từ bon → meilleur (so sánh hơn); trạng từ bien → mieux. Sau que ở ngôi người dùng đại từ nhấn mạnh (moi, toi, lui, elle…).
- Ví dụ: Cet appartement est plus grand que l'autre. / Il est aussi grand que moi. / C'est meilleur.
- Lỗi thường gặp: "plus bon" thay vì meilleur; quên que; dùng je thay moi sau que.

**G47 · Tính từ đứng trước danh từ** — A2 · A2.5 · tiên quyết: G13 · bắt buộc (một số) / nhận biết (dạng đặc biệt)
- Giải thích: một nhóm tính từ ngắn và thông dụng đứng trước danh từ: beau, bon, grand, petit, jeune, vieux, nouveau, joli, mauvais. Dạng đặc biệt trước nguyên âm: bel, nouvel, vieil (nhận biết).
- Ví dụ: un grand appartement / une belle maison / un bel hôtel.
- Lỗi thường gặp: đặt tất cả tính từ sau danh từ; quên dạng đặc biệt trước nguyên âm.

**G48 · Đại từ tân ngữ trực tiếp le/la/l'/les** — A2 · A2.6 · tiên quyết: G10, G37 · bắt buộc
- Giải thích: thay cụm danh từ làm tân ngữ trực tiếp. Đứng trước động từ đã chia; ở passé composé đứng trước trợ động từ.
- Ví dụ: Je vois Paul → Je le vois. / Je prends cette robe → Je la prends. / Je l'ai vu hier. / Je ne le vois pas.
- Lỗi thường gặp: đặt đại từ sau động từ như tiếng Việt; nhầm le/la theo giống của danh từ được thay.

**G49 · Đại từ tân ngữ gián tiếp lui/leur và me/te/nous/vous** — A2 · A2.6 · tiên quyết: G48 · bắt buộc
- Giải thích: thay "à + người": à lui/elle → lui, à eux/elles → leur. me, te, nous, vous dùng cho cả tân ngữ trực tiếp và gián tiếp.
- Ví dụ: Je lui parle. / Elle nous téléphone. / Je leur écris un e-mail.
- Lỗi thường gặp: dùng le/la thay lui; nhầm lui (số ít) và leur (số nhiều).

**G50 · Imparfait** — A2 · A2.7 · tiên quyết: G37, G19 · bắt buộc
- Giải thích: lấy gốc ngôi nous của hiện tại, bỏ -ons, thêm -ais, -ais, -ait, -ions, -iez, -aient. Ngoại lệ: être → ét- (j'étais). Dùng để mô tả bối cảnh, thói quen, trạng thái trong quá khứ.
- Ví dụ: Quand j'étais petit, j'habitais à la campagne. / Il faisait beau.
- Lỗi thường gặp: dùng passé composé cho mô tả/thói quen; quên đuôi -ons → -ions ở ngôi nous.

**G51 · Phân biệt passé composé và imparfait (mức đơn giản)** — A2 · A2.7 · tiên quyết: G41, G50 · nhận biết/bắt buộc ở câu đơn giản
- Giải thích: passé composé cho sự kiện đã hoàn tất, từng lần; imparfait cho bối cảnh, mô tả, thói quen.
- Ví dụ: Il pleuvait quand je suis sorti. / Hier, j'ai mangé au restaurant.
- Lỗi thường gặp: dùng một thì cho mọi câu kể.

**G52 · Futur simple (mức hạn chế)** — A2 · A2.8 · tiên quyết: G33, G50 · nhận biết + dùng thông dụng
- Giải thích: thêm -ai, -as, -a, -ons, -ez, -ont vào nguyên mẫu (bỏ -e của -re). Gốc bất quy tắc: être → ser-, avoir → aur-, aller → ir-, faire → fer-, pouvoir → pourr-, vouloir → voudr-, venir → viendr-.
- Ví dụ: Demain, je serai au bureau. / Nous partirons en juillet.
- Lỗi thường gặp: nhầm hiện tại hoặc futur proche; chia sai gốc bất quy tắc.

**G53 · si + hiện tại** — A2 · A2.8 · tiên quyết: G52 · bắt buộc (mẫu đơn giản)
- Giải thích: si + hiện tại, mệnh đề chính ở hiện tại/futur/imperatif.
- Ví dụ: Si tu veux, nous pouvons sortir. / S'il pleut, je reste à la maison. / Si tu as faim, mange !
- Lỗi thường gặp: dùng futur sau si; viết "si il" thay vì "s'il".

**G54 · Cách nói lịch sự (je voudrais, j'aimerais, pourriez-vous)** — A2 · A2.8 · tiên quyết: G18, G31 · nhận biết/dùng cụm cố định
- Giải thích: dùng như cụm cố định lịch sự; chưa dạy hệ thống conditionnel đầy đủ ở A2.
- Ví dụ: Je voudrais réserver une chambre. / J'aimerais un renseignement. / Pourriez-vous répéter ?
- Lỗi thường gặp: dùng je veux/peux với người lạ; dịch "Làm ơn" thành s'il vous plaît lặp lại không cần thiết.

**G55 · y và câu hỏi đảo ngữ (nhận biết)** — A2 · A2.9 · tiên quyết: G20, G23 · nhận biết
- Giải thích: y thay cho "à/dans + nơi chốn" (J'y vais); câu hỏi đảo ngữ gặp nhiều trong văn bản/dịch vụ (Avez-vous une réservation ?). Chỉ cần nhận biết ở A2.
- Ví dụ: Tu vas à la gare ? — Oui, j'y vais. / Avez-vous une réservation ?
- Lỗi thường gặp: không nhận ra y; dịch đảo ngữ như câu khẳng định.

**G56 · Đại từ quan hệ qui/que (nhận biết)** — A2 · A2.9 · tiên quyết: G48 · nhận biết
- Giải thích: qui thay cho chủ ngữ, que thay cho tân ngữ trực tiếp.
- Ví dụ: Voici le livre que j'aime. / La femme qui parle est ma professeure.
- Lỗi thường gặp: nhầm qui/que; bỏ đại từ quan hệ vì tiếng Việt dùng cấu trúc khác.

### 4.3 Thống kê ngữ pháp
- A1: **33** chủ điểm (G01–G33). A2: **23** chủ điểm (G34–G56). Tổng **56** chủ điểm.
- Chủ điểm cốt lõi hiện đã có trong ứng dụng: G02 (đầy đủ), G05/G10 (một phần). Còn lại **chưa có**.
- Các chủ điểm **nhận biết** (không bắt buộc dùng chủ động): G51 (ở mức phức tạp), G52 (mức hạn chế), G54 (cụm cố định), G55, G56.

---

## 5. Chương trình chia động từ

Ký hiệu thì: **P** = présent, **FP** = futur proche, **IMPÉR** = impératif, **PC** = passé composé, **IMP** = imparfait, **FS** = futur simple. Ưu tiên: **Cao** = học đầu module; **TB** = trung bình; **Thấp** = mở rộng.
Nhóm: **V1** = -er đều; **V1\*** = -er có thay đổi chính tả; **V2** = -ir đều (-iss-); **V3** = -re đều; **V4** = bất quy tắc; **VR** = phản thân.

### 5.1 Nhóm V4: bất quy tắc cốt lõi
| Nguyên mẫu | Nghĩa | Thì cần học | Module | Ưu tiên | Ví dụ |
|---|---|---|---|---|---|
| être | thì, là, ở | P (A1.1); PC (été), IMP (étais), FS (serai) | A1.1, A2.2, A2.7, A2.8 | Cao | Nous sommes à la gare. |
| avoir | có | P (A1.3); PC (eu), IMP (avais), FS (aurai) | A1.3, A2.2, A2.7 | Cao | J'ai un chat. |
| aller | đi | P (A1.6); FP (A1.9); PC với être (allé); FS (irai) | A1.6, A1.9, A2.3 | Cao | Je vais à la gare. |
| faire | làm | P (A1.8); PC (fait); IMP (faisais) | A1.8, A2.2 | Cao | Je fais du sport. |
| venir | đến | P (A1.6); PC với être (venu); passé récent | A1.6, A2.3 | Cao | Il vient de France. |
| vouloir | muốn | P (A1.5); PC (voulu); je voudrais | A1.5, A2.2 | Cao | Je voudrais un café. |
| pouvoir | có thể | P (A1.9); PC (pu) | A1.9, A2.2 | Cao | Je peux essayer ? |
| prendre | lấy, đi (xe), ăn uống | P (A1.5); PC (pris) | A1.5, A2.2 | Cao | Je prends un thé. |
| boire | uống | P (A1.5); PC (bu) | A1.5, A2.2 | TB | Nous buvons de l'eau. |
| comprendre | hiểu | P (A1.1 như cụm cố định; đủ ngôi ở A1.5); PC (compris) | A1.1, A1.5 | Cao | Je ne comprends pas. |
| apprendre | học | P (A1.5); PC (appris) | A1.5 | TB | J'apprends le français. |
| voir | thấy | P (A2.1); PC (vu) | A2.1, A2.2 | TB | Je vois mon ami. |
| dire | nói | P (A2.1); PC (dit) | A2.1, A2.2 | TB | Il dit bonjour. |
| lire | đọc | P (A2.1); PC (lu) | A2.1, A2.2 | TB | Je lis le journal. |
| écrire | viết | P (A2.1); PC (écrit) | A2.1, A2.2 | TB | J'écris un e-mail. |
| mettre | đặt, mặc | P (A2.1); PC (mis) | A2.1, A2.2 | TB | Je mets un manteau. |
| savoir | biết (cách) | P (A2.4); PC (su, ít dùng ở A2) | A2.4 | TB | Je sais nager. |
| devoir | phải | P (A2.4); PC (dû) | A2.4 | Cao | Je dois travailler. |
| connaître | quen biết | P (A2.4–A2.6); PC (connu) | A2.4 | TB | Je connais Paul. |
| recevoir | nhận | P, PC (reçu) | A2.6 | TB | Je reçois un e-mail. |
| partir, sortir, dormir | đi, ra ngoài, ngủ | P (A2.1); PC: partir dùng être (parti); sortir thường dùng être khi không có tân ngữ (sorti) nhưng avoir khi có tân ngữ; dormir dùng avoir (dormi) | A2.1, A2.3 | Cao | Je pars à huit heures. |
| ouvrir | mở | P, PC (ouvert) | A2.6 | Thấp | J'ouvre la porte. |

### 5.2 Nhóm V1 và V1\*: -er
| Nguyên mẫu | Nghĩa | Nhóm | Thì | Module | Ưu tiên | Ví dụ |
|---|---|---|---|---|---|---|
| parler | nói | V1 | P, PC (parlé), IMP | A1.2 | Cao | Nous parlons français. |
| habiter | sống, ở | V1 | P, PC, IMP | A1.2 | Cao | J'habite à Hanoï. |
| travailler | làm việc | V1 | P, PC, IMP | A1.2 | Cao | Il travaille à Lyon. |
| étudier | học (môn) | V1 | P | A1.2 | Cao | J'étudie le français. |
| aimer | thích, yêu | V1 | P, IMP | A1.8 | Cao | J'aime la musique. |
| regarder | nhìn, xem | V1 | P, IMPÉR | A1.3 | Cao | Regarde ! |
| écouter | nghe | V1 | P, IMPÉR | A1.1 (mệnh lệnh), A1.8 | Cao | Écoutez, s'il vous plaît. |
| jouer | chơi | V1 | P | A1.8 | Cao | Il joue au football. |
| chercher | tìm | V1 | P | A1.9 | TB | Je cherche une robe. |
| tourner | rẽ | V1 | P, IMPÉR | A1.6 | Cao | Tournez à gauche. |
| traverser | băng qua | V1 | P, IMPÉR | A1.6 | TB | Traversez la rue. |
| continuer | tiếp tục | V1 | P, IMPÉR | A1.6 | TB | Continuez tout droit. |
| arriver, rester, rentrer, entrer | đến, ở lại, trở về, vào | V1 | P; PC thường với être (rentrer: être khi không có tân ngữ, avoir khi có tân ngữ) | A2.3 | Cao | Elle est arrivée hier. |
| visiter | thăm | V1 | P, PC | A2.3 | Cao | Nous avons visité Lyon. |
| téléphoner, appeler, demander, répondre | gọi điện, gọi, hỏi, trả lời | V1/V3 | P, PC | A2.6 | Cao | Je lui téléphone. |
| manger | ăn | V1\* (nous mangeons) | P, PC | A1.5 | Cao | Nous mangeons du pain. |
| commencer | bắt đầu | V1\* (nous commençons) | P | A1.7 | TB | Je commence à neuf heures. |
| acheter | mua | V1\* (j'achète) | P, FP, PC | A1.9 | Cao | J'achète une robe. |
| appeler | gọi tên, gọi điện | V1\* (j'appelle) | P, PC | A2.6 | TB | J'appelle un taxi. |
| payer | trả tiền | V1\* (je paie/paye) | P | A1.9 | TB | Je paie par carte. |
| essayer | thử | V1\* (j'essaie) | P | A1.9 | TB | Je peux essayer ? |
| envoyer | gửi | V1\* (j'envoie) | P, PC | A2.6 | Cao | J'envoie un e-mail. |
| coûter | có giá | V1 | P | A1.9 | Cao | Ça coûte vingt euros. |

### 5.3 Nhóm V2, V3, VR
| Nguyên mẫu | Nghĩa | Nhóm | Thì | Module | Ưu tiên | Ví dụ |
|---|---|---|---|---|---|---|
| finir | kết thúc | V2 | P, PC (fini) | A1.8 | Cao | Je finis à six heures. |
| choisir | chọn | V2 | P, PC (choisi) | A1.8 | Cao | Nous choisissons un film. |
| réussir | thành công | V2 | P, PC | A2.6 | TB | Elle réussit son examen. |
| attendre | chờ | V3 | P, PC (attendu) | A2.1 | Cao | J'attends le bus. |
| répondre | trả lời | V3 | P, PC (répondu) | A2.1 | Cao | Il répond à l'e-mail. |
| vendre | bán | V3 | P, PC (vendu) | A2.1 | TB | Elle vend des fleurs. |
| entendre | nghe thấy | V3 | P, PC | A2.1 | TB | J'entends la radio. |
| descendre | xuống | V3 | P; PC thường với être khi chuyển động (descendu), avoir khi có tân ngữ | A2.3 | TB | Il est descendu. |
| s'appeler | tên là | VR | P | A1.1 | Cao | Je m'appelle Lan. |
| se lever, se coucher, se réveiller | thức dậy, đi ngủ, tỉnh dậy | VR | P, PC với être | A2.1 | Cao | Je me lève à sept heures. |
| se laver, s'habiller | tắm gội, mặc đồ | VR | P, PC | A2.1 | Cao | Elle s'habille. |
| se reposer | nghỉ ngơi | VR | P, IMPÉR | A2.4 | TB | Repose-toi. |
| se promener | đi dạo | VR | P | A1.8 (○) / A2.1 | Thấp | Nous nous promenons. |

### 5.4 Thống kê
- **6 nhóm động từ**: V1, V1\*, V2, V3, V4, VR.
- Khoảng **60 động từ** (nhóm theo mã). Hiện trong ứng dụng mới có **1** động từ (être, hiện tại).
- Thì cần học: A1 = P, FP, cụm mệnh lệnh; A2 = PC, IMP, IMPÉR (đầy đủ), FS (hạn chế), passé récent.

---

## 6. Chương trình luyện tập

### 6.1 Các dạng bài tập
| Dạng | Mô tả | Tình trạng trong ứng dụng |
|---|---|---|
| Nhận biết giống và mạo từ | Điền le/la/l' hoặc un/une | Đã có (tự sinh từ danh từ) |
| Chia động từ | Điền dạng chia theo ngôi, thì | Đã có cho être (hiện tại) |
| Dịch Việt → Pháp | Gõ câu tiếng Pháp | Đã có (9 câu) |
| Dịch Pháp → Việt | Chọn hoặc gõ nghĩa tiếng Việt | Chưa có |
| Điền từ vào chỗ trống | Chọn/gõ từ còn thiếu (giới từ, tính từ…) | Một phần (mạo từ, chia động từ) |
| Sắp xếp câu | Sắp các từ thành câu đúng | Chưa có |
| Đọc hiểu | Đoạn 50–150 từ + câu hỏi | Chưa có |
| Nghe hiểu | Nghe (TTS) rồi trả lời câu hỏi | Chưa có (TTS hiện chỉ để nghe từ/câu) |
| Tình huống giao tiếp | Đóng vai: gọi món, hỏi đường, đặt phòng… | Chưa có |
| Ôn tập và kiểm tra cuối module | 20 câu trộn các dạng, đạt ≥ 80% | Chưa có; ôn đến hạn và Sổ lỗi đã có |

### 6.2 Bài tập theo module (gợi ý)
| Module | Bài tập trọng tâm |
|---|---|
| A1.1 | Dịch Việt → Pháp chào hỏi; điền từ (je suis/je m'appelle); nghe và gõ số 0–20; tình huống: chào và giới thiệu. |
| A1.2 | Chia -er; đổi giống quốc tịch; điền c'est/il est; dịch giới thiệu người; tình huống: giới thiệu bạn. |
| A1.3 | Nhận giống và mạo từ (mở rộng); số nhiều; tính từ hòa hợp; điền il y a/voici; sắp xếp câu mô tả. |
| A1.4 | Điền mon/ma/mes, son/sa/ses; phủ định ne…pas/pas de; nói tuổi; đọc hiểu đoạn về gia đình. |
| A1.5 | Điền du/de la/de l'/des; chia vouloir/prendre/boire; tình huống: gọi món; đọc thực đơn. |
| A1.6 | Điền à/au/aux, en/au/aux; chia aller/venir; sắp xếp câu chỉ đường; tình huống: hỏi đường. |
| A1.7 | Nói giờ (nghe và gõ); lundi/le lundi; chọn từ để hỏi; đọc lịch. |
| A1.8 | Chia -ir; faire/jouer/aimer; chọn trạng từ tần suất; đọc quảng cáo hoạt động. |
| A1.9 | ce/cet/cette/ces; số 21–100 (nghe và gõ giá); futur proche; tình huống: mua đồ. |
| A1.10 | Kiểm tra tổng hợp A1; điền biểu mẫu; 6 tình huống tổng hợp. |
| A2.1 | Chia -re; phản thân; sắp xếp câu thói quen; đọc ngắn về một ngày. |
| A2.2 | Chia passé composé (avoir); phủ định PC; sắp xếp câu kể chuyện; nghe kể cuối tuần. |
| A2.3 | Chọn avoir/être; hòa hợp; đọc bưu thiếp; tình huống: kể kỳ nghỉ. |
| A2.4 | avoir mal à; devoir/il faut; mệnh lệnh; tình huống: đi khám bệnh; nghe lời dặn. |
| A2.5 | So sánh; tính từ trước danh từ; đọc tin thuê nhà; viết mô tả nhà. |
| A2.6 | Thay thế bằng le/la/les/lui/leur; đọc và viết email ngắn; tình huống: gọi điện đặt lịch. |
| A2.7 | Chia imparfait; chọn PC hay imparfait (câu đơn giản); đọc hồi ký ngắn. |
| A2.8 | Futur proche và futur simple (hạn chế); si + hiện tại; tình huống: mời và từ chối. |
| A2.9 | Kiểm tra tổng hợp A2; tình huống: đặt phòng, hỏi thông tin; nhận biết y, đảo ngữ, qui/que. |

### 6.3 Kiểm tra cuối module
- 20 câu: 6 từ vựng, 6 ngữ pháp/chia động từ, 4 dịch, 2 đọc/nghe, 2 tình huống.
- **Điều kiện chính để chuyển module: đạt ít nhất 80%** (áp dụng cho cả A1 và A2). Dưới 80% thì nên ôn lại danh sách lỗi rồi làm lại sau khoảng 3 ngày (khuyến nghị).
- Lỗi sai tự động vào Sổ lỗi; mục có box ≥ 3 sau kiểm tra được xem là "đã nắm".

---

## 7. Lộ trình học

Nhịp mặc định: mỗi module 2 tuần. **Tuần a** = nội dung mới + luyện tập; **Tuần b** = nội dung mới còn lại + ôn + kiểm tra cuối module. Mỗi buổi gồm 10 phút ôn đến hạn.

### 7.1 Bảng tuần

| Tuần | Module | Nội dung học mới | Ôn tập | Mục tiêu cuối tuần | Kiểm tra / điều kiện chuyển |
|---|---|---|---|---|---|
| 1–2 | A1.1 | G01–G04, G16 (0–20), chào hỏi | — | Tự giới thiệu, đếm 0–20 | Kiểm tra A1.1 ≥ 80% |
| 3–4 | A1.2 | G05–G08, quốc tịch, nghề | A1.1 | Giới thiệu bản thân và một người | Kiểm tra A1.2 ≥ 80% |
| 5–6 | A1.3 | G09–G13, đồ vật, màu | A1.1–A1.2 | Mô tả phòng/đồ vật | Kiểm tra A1.3 ≥ 80% |
| 7–8 | A1.4 | G14–G16, gia đình, nhà | A1.1–A1.3 | Giới thiệu gia đình | Kiểm tra A1.4 ≥ 80% |
| 9–10 | A1.5 | G17–G19, ăn uống | A1.1–A1.4 | Gọi món | Kiểm tra A1.5 ≥ 80% |
| 11 | Ôn tập 1 | Không có nội dung mới | A1.1–A1.5 | Giảm danh sách đến hạn (khuyến nghị < 10) | Kiểm tra giữa A1 ≥ 80% |
| 12–13 | A1.6 | G20–G22, thành phố | A1.1–A1.5 | Hỏi và chỉ đường | Kiểm tra A1.6 ≥ 80% |
| 14–15 | A1.7 | G23–G26, giờ, ngày | A1.1–A1.6 | Nói giờ, lịch tuần | Kiểm tra A1.7 ≥ 80% |
| 16–17 | A1.8 | G27–G29, sở thích | A1.1–A1.7 | Nói về sở thích | Kiểm tra A1.8 ≥ 80% |
| 18–19 | A1.9 | G30–G33, mua sắm | A1.1–A1.8 | Mua đồ, nói kế hoạch gần | Kiểm tra A1.9 ≥ 80% |
| 20–21 | A1.10 | Không có chủ điểm mới | A1.1–A1.9 | 6 tình huống A1 | Kiểm tra tổng hợp A1 ≥ 80% |
| 22 | Ôn tập 2 | Củng cố điểm yếu từ Sổ lỗi | A1 | Dọn danh sách ôn đến hạn | Điều kiện sang A2: kiểm tra tổng hợp A1.10 đạt ≥ 80% |
| 23–24 | A2.1 | G34–G36 | A1 | Kể một ngày | Kiểm tra A2.1 ≥ 80% |
| 25–26 | A2.2 | G37–G40 | A1, A2.1 | Kể cuối tuần | Kiểm tra A2.2 ≥ 80% |
| 27–28 | A2.3 | G41–G42 | A2.1–A2.2 | Kể kỳ nghỉ | Kiểm tra A2.3 ≥ 80% |
| 29–30 | A2.4 | G43–G45 | A2.1–A2.3 | Nói về sức khỏe | Kiểm tra A2.4 ≥ 80% |
| 31 | Ôn tập 3 | Không có nội dung mới | A2.1–A2.4 | Giảm lỗi passé composé | Kiểm tra giữa A2 ≥ 80% |
| 32–33 | A2.5 | G46–G47 | A2.1–A2.4 | Mô tả và so sánh | Kiểm tra A2.5 ≥ 80% |
| 34–35 | A2.6 | G48–G49 | A2.1–A2.5 | Viết email công việc | Kiểm tra A2.6 ≥ 80% |
| 36–37 | A2.7 | G50–G51 | A2.2–A2.6 | Kể tuổi thơ | Kiểm tra A2.7 ≥ 80% |
| 38–39 | A2.8 | G52–G54 | A2.2–A2.7 | Mời, hẹn, kế hoạch | Kiểm tra A2.8 ≥ 80% |
| 40–41 | A2.9 | G55–G56, dịch vụ | A2 | 8 tình huống A2 | Kiểm tra tổng hợp A2 ≥ 80% |
| 42 | Ôn tập 4 | Củng cố điểm yếu | A1–A2 | Kết thúc lộ trình | — |

Tổng **42 tuần**, gồm 4 tuần ôn tập. Số tuần thực tế sẽ phụ thuộc người học.

### 7.2 Điều kiện chuyển module
**Điều kiện chính (bắt buộc):** bài kiểm tra cuối module đạt **ít nhất 80%**.

**Khuyến nghị (không bắt buộc):**
- Xem lại các lỗi sai của module trong Sổ lỗi, đặc biệt lỗi nhóm **grammar**/**conjugation** lặp nhiều lần.
- Ôn các từ chưa nhớ; danh sách câu đến hạn của module nên ít (ví dụ < 10).
- Đọc to các câu mẫu của module không nhìn bản dịch.

---

## 8. Phân tích khoảng trống hiện tại

### 8.1 So sánh
| Hạng mục | Đang có | Cần theo chương trình | Khoảng trống |
|---|---|---|---|
| Từ vựng | 150 từ A1 (119 danh từ, 9 số, 8 tính từ, 7 cụm, 5 thán từ, 2 trạng từ) | ~500 A1 + ~600 A2 | ~350 A1, ~600 A2 |
| Ngữ pháp | 2 chủ đề (mạo từ/giống, être) | 56 chủ điểm | ~54 chủ điểm |
| Động từ | 1 (être, hiện tại) | ~60 động từ, 6 thì/dạng | ~59 động từ |
| Bài tập | 9 câu dịch + bài tự sinh (mạo từ theo 119 danh từ, chia être) | Mỗi module 8–10 loại | Hầu hết loại bài chưa có |
| Module | Chưa tổ chức theo module | 19 module | Cần trường dữ liệu `module` |
| Nghe/đọc | Có TTS cho từ và câu, chưa có bài nghe/đọc | Theo module | Chưa có |

### 8.2 Nội dung nên sửa hoặc phân loại lại (chỉ đề xuất, chưa sửa)
1. **Thứ trong tuần (lundi…dimanche):** hiện có `article`/`gender` nên bài mạo từ tự sinh có thể đưa ra "un lundi" không tự nhiên. Nên đánh dấu loại trừ khỏi bài mạo từ (cần thêm cờ dữ liệu, chưa làm).
2. **monsieur/madame:** dùng làm xưng hô (không mạo từ) trong ví dụ; bài mạo từ "le monsieur/la madame" không tự nhiên.
3. **Số đếm deux–dix** và tính từ (rouge… petit): hiện chưa có dạng giống cái và số nhiều (grande/petite; rouges). Cần trường dạng biến thể hoặc bài tập riêng.
4. **"un étudiant":** ví dụ trước đây bị chấm sai khi viết "Je suis un étudiant". Theo quy tắc G07 đây có thể không phải lỗi hệ thống mà là quy tắc đúng; chưa chắc chắn, cần tự rà lại quy tắc c'est/il est và thêm giải thích tiếng Việt vào gợi ý sai.
5. **"professeur" / "professeure":** cả hai đang được chấp nhận. Cần tự quyết định có dạy dạng nữ không (chưa chắc chắn dạng nào nên ưu tiên).
6. **Nghĩa tiếng Việt cần rà:** soirée, glace, femme, fille (đã rà ở mục 3.3), cùng frère, sœur, garçon (đa nghĩa tùy ngữ cảnh), cuisine (nhà bếp/nấu ăn), bureau (bàn/văn phòng), poste (la poste ≠ le poste), fruit, pardon.
7. **Chữ œ:** quy tắc kiểm tra elision trong test hiện không tính œ (ví dụ œuf); nếu thêm œuf cần cập nhật bài kiểm tra tương ứng (chưa làm).
8. **Từ nhận biết ở A1:** université, pont, église, mairie có thể chuyển thành nhận biết (○), không buộc học chủ động.
9. **Ví dụ dùng cấu trúc chưa dạy:** nhiều ví dụ hiện có dùng avoir/il y a/voici trước G09/G12; trong lộ trình mới các cấu trúc này xuất hiện ở A1.3, cần xếp lại ví dụ ở module tương ứng.

### 8.3 Cấu trúc dữ liệu cần quyết định (chưa thay đổi)
- Manifest hiện chia theo **cấp** (A1) và **loại** (vocab, grammar, verbs, exercises); chưa có module. Cần chọn: (a) thêm trường `module` vào từng mục; hoặc (b) tách gói theo module (a1-m01-vocab…).
- Từ vựng chưa có trường chủ đề, ưu tiên (★/○/◆), dạng biến thể (giống cái/số nhiều), cờ loại trừ khỏi bài mạo từ.
- Ngữ pháp có `sections` và `practice`; cần quyết định cách lưu các bảng chia nhiều thì và lỗi thường gặp.
- Động từ hiện chỉ có `present`; cần thêm thì (passé composé, imparfait, impératif, futur) và cờ trợ động từ (avoir/être).
- Bất kỳ thay đổi nào đối với schema cần tương thích với tiến độ cũ (itemId cố định) và sao lưu.

### 8.4 Thứ tự triển khai đề xuất
1. **Giai đoạn A (nền A1.1–A1.3):** thêm số 0–20, chào hỏi, quốc tịch/nghề; G01–G13; động từ avoir, -er; bài tập c'est/il est, chia -er, số nhiều.
2. **Giai đoạn B (A1.4–A1.6):** gia đình/nhà; ăn uống; thành phố; G14–G22; động từ vouloir, prendre, boire, aller, venir.
3. **Giai đoạn C (A1.7–A1.10):** giờ giấc, sở thích, mua sắm, kiểm tra tổng hợp; G23–G33; futur proche.
4. **Giai đoạn D (A2.1–A2.5):** thói quen, passé composé, du lịch, sức khỏe, mô tả.
5. **Giai đoạn E (A2.6–A2.9):** công việc, imparfait, kế hoạch, dịch vụ, kiểm tra tổng hợp A2.
6. **Song song:** thêm các dạng bài mới (sắp xếp câu, đọc hiểu, nghe hiểu, tình huống) vào ứng dụng theo từng giai đoạn; tự rà soát nội dung/dữ liệu/tính nhất quán trước khi tích hợp (quy trình ở 8.5).

### 8.5 Tự rà soát và điểm chưa chắc chắn
**Quy trình tự rà soát** (không yêu cầu người khác xác nhận): (1) đối chiếu nội dung với `vocab.json` và mục 4–6 của tài liệu; (2) kiểm tra tính nhất quán (số từ, số module, mã G/V, số tuần); (3) kiểm tra dữ liệu (mỗi từ đúng một module, không trùng); (4) đánh dấu rõ chỗ chưa chắc chắn bên dưới. Việc tự rà không đảm bảo nội dung hoàn toàn đúng; các điểm sau **chưa được xác minh**.
- **Vị trí của futur proche (G33):** đặt ở cuối A1 vì dùng được ngay với aller; một số lộ trình đặt đầu A2. Nếu chọn A2, bỏ G33 khỏi A1.9 và chuyển sang A2.1.
- **Mức độ của futur simple (G52), qui/que (G56), y và đảo ngữ (G55):** để ở mức nhận biết/hạn chế; một số chương trình xếp vào B1.
- **-ir đều (G27) ở A1.8:** có thể chuyển A2.1 nếu muốn A1 nhẹ hơn.
- **Số lượng từ và số giờ học:** là ước tính; có thể điều chỉnh sau khi thử với người học thật.
- **Taxi! 1:** tài liệu này chưa đối chiếu trực tiếp với sách giáo khoa Taxi!; chưa đối chiếu thứ tự bài học; nếu có sách, nên tự so khớp.
- **Ví dụ tiếng Pháp:** mới được tự rà soát về ngữ pháp, chưa có người bản ngữ kiểm tra; có thể còn sai sót.
- **Cách dùng avoir/être (G41):** hướng dẫn cho sortir, monter, descendre, rentrer, retourner là quy tắc thông dụng cho người mới học, chưa kiểm chứng với nguồn tham khảo; có thể còn trường hợp ngoại lệ.
- **Nghĩa tiếng Việt của soirée, glace, femme, fille:** đã tinh chỉnh ghi chú theo cách dùng phổ biến; chưa được người bản ngữ xác nhận.
- **Ngưỡng 80%:** là lựa chọn của tài liệu, chưa thử với người học thật.

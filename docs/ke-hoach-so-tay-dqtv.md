# Kế hoạch app "Sổ tay Dân Quân Tự Vệ"

> Tài liệu chốt sau các buổi trao đổi với chủ dự án (11–12/2026).
> Đây là nguồn sự thật cho việc xây app. Khi bắt tay làm, đọc HẾT tệp này trước,
> làm đúng theo đây, không hỏi lại những điều đã chốt. Điều gì chưa có ở đây mới hỏi.
>
> Tạm lưu trong repo hoinongdan vì repo mới chưa tạo. Khi repo `sotay99/app-so-tay-dqtv`
> có rồi, chép tệp này sang đó (ví dụ `docs/ke-hoach.md`) và cập nhật ở đó từ đấy về sau.

---

## 0. NGUYÊN TẮC BẮT BUỘC — KHÔNG ĐƯA QUÂN SỐ LÊN MẠNG

Theo ý kiến cấp trên của chủ dự án: **thông tin quân số không được đưa lên môi trường internet.**
App không được lưu bất cứ thứ gì cho biết đơn vị có những ai, bao nhiêu người, tổ chức ra sao.

Cụ thể, app **KHÔNG có**, và không ai được thêm lại:

- hồ sơ cá nhân chiến sĩ (họ tên, ngày sinh, số điện thoại, địa chỉ, cấp bậc, chức vụ, loại dân quân, năm vào…);
- danh sách quân số, danh sách thành viên đơn vị;
- cây tổ chức đại đội / trung đội / tiểu đội;
- tài khoản chiến sĩ, luồng "xin vào đơn vị – chờ duyệt";
- "ai đã làm / ai chưa làm", "đã đọc / đã nắm" (muốn có thì phải có danh sách quân số để đối chiếu);
- tổng hợp kết quả **theo từng người** qua nhiều bài.

Nội dung mật cũng không được đưa lên app. Mọi khung soạn thảo và tải tệp lên đều có lời nhắc (mục 5).

Khi có yêu cầu mới, phải đối chiếu với nguyên tắc này trước. Nếu đụng tới thì báo chủ dự án, không tự làm.

## 1. Mục đích

App giúp các đồng chí dân quân tự vệ (DQTV) cấp xã/phường:

- học tập kiến thức chính trị, quân sự, pháp luật, kỹ năng, quy định riêng của đơn vị;
- đọc tin tức, thông báo, mệnh lệnh, lưu ý, nội dung quán triệt do chỉ huy soạn;
- làm bài kiểm tra, tham gia quán triệt, góp ý kiến, gửi đơn trình báo qua **biểu mẫu**;
- được AI kèm học qua module Tập huấn.

Chỉ huy dùng app để soạn nội dung và **xem kết quả học tập của đơn vị**.

Trọng tâm là **module Biểu mẫu** (gần giống Google Forms), lấy mã nguồn từ repo hoinongdan
(`src/js/app/14c-survey.js`), cùng module Tập huấn bằng AI (`src/js/app/19-training.js`).

- **Tên app:** Sổ tay Dân Quân Tự Vệ (tên ngắn: Sổ tay DQTV)
- **Slogan:** "Học mọi lúc – Quán triệt mọi nơi"; dòng phụ: "Mỗi chiến sĩ một cuốn sổ tay học tập luôn bên mình"
- **Lĩnh vực ứng dụng** (lấy học tập làm trọng tâm): học tập chính trị (nghị quyết, đường lối của Đảng, chính sách,
  pháp luật của Nhà nước); học Luật Dân quân tự vệ cùng nghị định, thông tư hướng dẫn (không gồm tài liệu mật);
  quán triệt nội dung cũ và mới trong đơn vị; kiểm tra lý thuyết sau huấn luyện; thi tìm hiểu (truyền thống,
  lịch sử địa phương, ngày lễ lớn); kỹ năng phòng chống thiên tai, cứu hộ cứu nạn, phòng cháy chữa cháy;
  an toàn không gian mạng; ôn luyện thường xuyên; lắng nghe ý kiến cấp dưới; tiếp nhận trình báo của chiến sĩ
- **Chi phí:** chủ dự án tự làm cùng Claude, miễn phí. Bỏ qua cột "Báo giá" trong bảng
  tính ý tưởng gốc (Google Sheet "APP DÂN QUÂN TỰ VỆ").

## 2. Các quyết định đã chốt

| Chủ đề | Quyết định |
|---|---|
| Nền tảng | **Web app trước** (hoàn thiện, cài được lên màn hình điện thoại). Sau đó **bọc chính mã đó** bằng Capacitor thành app **Android**, cuối cùng là **iOS**. Cả ba dùng **chung một cơ sở dữ liệu**. Không viết lại bằng React Native. |
| Repo | Repo riêng: **`sotay99/app-so-tay-dqtv`** |
| Firebase | Dự án riêng, mã dự án **`so-tay-dqtv`**. Không dùng chung với hoinongdan. |
| Tên miền | **`dqtv.sotay.org`** (chắc chắn sẽ có, hiện chưa trỏ DNS). Trước đó dùng `so-tay-dqtv.web.app`. |
| Luật Firebase | Giai đoạn thử nghiệm: **mở hoàn toàn**, chỉ dùng **dữ liệu mẫu**. Siết lại khi hoàn thiện. |
| Đăng nhập | **Chỉ cán bộ chỉ huy đăng nhập** (tài khoản Google). Các cách đăng nhập khác tính sau. |
| Chiến sĩ | **Không có tài khoản.** Nhập **mã đơn vị + mật khẩu** để vào không gian đơn vị. App không lưu danh sách chiến sĩ. |
| Mật khẩu mã đơn vị | **Bắt buộc** (khác hoinongdan, ở đó là tuỳ chọn). Chỉ huy đổi được bất cứ lúc nào khi bị lộ. |
| Tổ chức | Nhiều xã/phường, **không có cấp huyện**, cấp trên là tỉnh/thành phố. |
| Mã đơn vị | Làm **như mã xã của hoinongdan**: ai có tài khoản Google cũng tạo được mã mới và thành Chủ mã. |
| Cấp tỉnh | **Chỉ là tên hiển thị**, không có tài khoản hay màn hình riêng. |
| Danh xưng | Tỉnh/Thành phố, Xã/Phường, Ấp/Thôn/Khu phố là **danh xưng động** cho toàn app, như hoinongdan. |
| Danh mục ấp/thôn | **Bỏ** (trước chỉ dùng cho hồ sơ). Chỉ giữ danh xưng. |
| Cây đơn vị, hồ sơ, quân số | **Bỏ hẳn** (mục 0). |
| Tin tức | Chỉ huy soạn, chiến sĩ **chỉ đọc**. Không xác nhận, không bình luận. |
| Họ tên trên biểu mẫu | **Như Google Forms**: người soạn tự quyết hỏi gì, app không có ô bắt buộc nào. |
| Ai làm được biểu mẫu | Mặc định **ai có mã bài / link / QR là làm được** (như Google Forms). Người soạn bật được **"Chỉ người có mã đơn vị"** cho từng biểu mẫu. |
| Tổng hợp kết quả | Chỉ **theo từng bài**, không gom theo người. |
| Thư viện tài liệu, Tập huấn AI | **Giữ.** Luôn có cảnh báo cấm đưa tài liệu mật. |
| Admin hệ thống | Tài khoản Google của chủ dự án (khai báo ở `system_config/admins` khi dựng, KHÔNG ghi email vào mã nguồn). |
| Tin tức web / Nhóm Facebook (bảng tính gốc) | **Bỏ**, thay bằng Tin tức đơn vị. |
| AI | Có. Dùng **khoá Gemini trả phí** của chủ dự án, một hàm AI máy chủ **dùng chung toàn app**. |
| Ai dùng AI soạn câu hỏi | **Chỉ cán bộ chỉ huy.** |
| Logo, màu | Chưa có logo. Tạm dùng **màu xanh quân phục** và chữ "Sổ tay DQTV". Không dùng quân hiệu hay huy hiệu chính thức. |
| Mã nguồn | **Chép một lần** từ hoinongdan rồi phát triển riêng. Sửa lỗi ở bên nào thì mang sang bên kia bằng tay khi cần. |

## 3. Kiến trúc kỹ thuật

### 3.1 Giống hoinongdan

- HTML/CSS/JS thuần, **không framework**. Mã ứng dụng chia phần theo `src/js/app/manifest.json`,
  bọc trong **một IIFE** (mở ở `01-foundation.js`, đóng ở phần CUỐI manifest cùng khối `boot()`).
- Có `scripts/build-static.js` (ghép phần, vân tay SHA-256, sinh `public/`), cùng các script kiểm tra
  `validate-bundle-scope.js`, `validate-static.js`, … Thư mục `public/` do build sinh ra, không đưa vào git.
- `index.html` **giữ mỏng**.
- Firebase Realtime Database + Auth (Google) + Storage + Hosting; Cloud Functions cho AI và ảnh xem trước link.
- GitHub Actions:
  - đẩy nhánh phụ thì tự sinh **Firebase Hosting preview channel**
    (`so-tay-dqtv--<nhánh>-<mã>.web.app`);
  - đẩy `main` thì deploy production.
- **Môi trường tham quan** (dữ liệu mẫu, không ghi Firebase) như hoinongdan, để thử trên bản xem trước.
- Khai báo tên miền xem trước vào **Firebase Auth → Authorized domains** ngay từ đầu,
  để cán bộ đăng nhập Google được trên bản xem trước.

### 3.2 Chép gì từ hoinongdan

| Lấy | Bỏ |
|---|---|
| Lõi: đăng nhập Google (cho cán bộ), mã xã (đổi thành mã đơn vị), vào mã bằng mật khẩu (luồng "khách qua mã" — dùng cho chiến sĩ), phân quyền hai lớp (`publicPerms` + `grants` đích danh, chỉ cho cán bộ), màn thiết lập ban đầu chọn danh xưng, giao diện chung (modal, toast, tab, `escapeHtml`, `render`), nhật ký hoạt động, thùng rác | Sổ vay vốn, phương án vay, thu–chi, biên lai, phê duyệt lãi, quyết toán, thực lực Hội, **hồ sơ hội viên**, danh mục ấp/thôn, Trung tâm dữ liệu Drive (trừ phần đọc tệp cần cho Thư viện), Phòng họp, mẫu chi hội, chat "Chàng Nông dân", tạo bài tuyên truyền |
| Module Biểu mẫu `14c-survey.js` (gần nguyên vẹn) | Chế độ nhận biết người trả lời **theo tài khoản Google** (chiến sĩ không có tài khoản) |
| Module Tập huấn `19-training.js`, `19a-training-sample.js` | |
| Bộ đọc tệp (PDF bằng pdf.js, Word bằng mammoth, PowerPoint, Excel, ảnh thì nhờ AI đọc) | |
| Trình xem tệp xlsx/pptx nếu Thư viện cần | |

Mọi chữ "Chàng Nông dân", "hội viên", "Hội" phải đổi theo ngữ cảnh DQTV
(cách gọi: **"đồng chí"**).

### 3.3 Danh xưng động — BẮT BUỘC

Không viết cứng chữ "Tỉnh", "Xã", "Ấp" trong giao diện. Luôn gọi hàm:

- `provinceLevelLabel()` / `provinceLevelLabelLower()` — Tỉnh hoặc Thành phố
- `adminLevelLabel()` / `adminLevelLabelLower()` — Xã hoặc Phường
- `subAdminLabel()` / `subAdminLabelLower()` — Ấp/Khu phố/Thôn/…

Màn thiết lập ban đầu BẮT BUỘC chọn đủ ba loại.

### 3.4 AI — theo kiến trúc mới, KHÔNG theo kiểu cũ

Không làm kiểu cũ của hoinongdan (khoá để trong `system_config/ai_providers`, trình duyệt gọi thẳng
Gemini). Làm theo **kế hoạch nâng cấp AI của hoinongdan** ngay từ đầu:

- Khoá Gemini chỉ nằm trong **Secret Manager** (bí mật `GEMINI_API_KEY`) của dự án `so-tay-dqtv`.
  Đề xuất **tạo một khoá riêng** cho app này, cùng tài khoản trả tiền với hoinongdan.
- Một hàm máy chủ (kiểu `aiGemini`, đường dẫn `/api/ai`) **dùng chung toàn app**:
  - chỉ dùng Flash; lỗi 503/429 thì tự thử lại; giảm chế độ suy nghĩ; chữ chảy dần (streaming);
  - **xác minh đăng nhập thật**. Chưa đăng nhập thì trả câu
    "Đồng chí cần đăng nhập trước khi dùng tính năng này";
  - **hạn mức token thật cho từng cán bộ**, cộng **cầu dao tổng theo USD/ngày**;
  - **kiểm tra quyền ở máy chủ**: soạn câu hỏi, soạn đề, tóm tắt kết quả chỉ cho cán bộ chỉ huy;
  - luật database chặn trình duyệt tự sửa bộ đếm hạn mức.
- Trang học viên Tập huấn (chiến sĩ không đăng nhập) dùng **ngoại lệ "gia sư"**:
  - máy chủ tự đọc bài học từ database và tự ghép câu lệnh;
  - mỗi tin tối đa 500 ký tự, lịch sử 12 lượt, câu trả lời tối đa 800 token, chỉ nhận chữ;
  - trần theo mã bài, theo thiết bị, theo IP; cầu dao riêng; bất thường thì tự khoá bài;
  - App Check (reCAPTCHA Enterprise).
- Có màn hình **"Hạn mức và mức dùng AI"** trong Cài đặt Admin: sửa hạn mức, xem token và tiền đã tốn hôm nay.
- **Thứ tự:** chờ hàm AI của hoinongdan làm xong và chạy ổn, rồi **chép thiết kế đó sang**,
  để hai app dùng chung một thiết kế.
- Dự án Firebase phải lên **gói Blaze** (vì Functions + Secret Manager), kèm cảnh báo ngân sách.
  Chỉ cần từ GĐ 4. GĐ 0–3 chạy trên gói miễn phí Spark.

## 4. Vai trò và cách vào app

| Vai trò | Ai | Cách vào | Quyền |
|---|---|---|---|
| Admin hệ thống | Chủ dự án | Đăng nhập Google | Xem mọi mã đơn vị, chỉnh hạn mức AI, xem mức dùng |
| Chủ mã | Người tạo mã đơn vị, thường là Chỉ huy trưởng Ban CHQS | Đăng nhập Google | Toàn quyền trong đơn vị: đặt và đổi mật khẩu mã, cấp quyền cán bộ |
| Cán bộ chỉ huy | Chỉ huy phó, chính trị viên… được Chủ mã cấp quyền đích danh theo email | Đăng nhập Google, nhập mã đơn vị | Theo từng module (Không xem / Xem / Sửa như hoinongdan): soạn tin tức, biểu mẫu, ngân hàng câu hỏi, tài liệu, tập huấn; dùng AI; xem kết quả |
| Chiến sĩ | Bất kỳ ai được chỉ huy cho mã và mật khẩu đơn vị | **Không đăng nhập.** Nhập mã đơn vị + mật khẩu (nhớ trên máy, đổi mật khẩu thì phải nhập lại) | Đọc tin tức, thấy danh sách biểu mẫu đang mở, đọc thư viện, vào học tập huấn. Làm bài bằng mã bài / link / QR |

- `grants` chỉ chứa **tài khoản cán bộ** do Chủ mã chủ động cấp quyền.
  Không còn việc tự thêm khách vào `grants` khi họ vào mã (`ensureGrantEntryForGuest` của hoinongdan bỏ đi).
- Khi siết luật (giai đoạn cuối): kiểm tra mã + mật khẩu đơn vị **ở máy chủ** (Cloud Function cấp quyền đọc
  tạm), không để trình duyệt tự đọc mật khẩu từ `config` để so như hoinongdan đang làm.

## 5. Các module

### 5.1 Tin tức đơn vị

- **Ai soạn:** cán bộ có quyền sửa module Tin tức. Chiến sĩ **chỉ đọc**.
- **Loại tin:** Thông báo / Mệnh lệnh / Lưu ý / Quán triệt.
- **Mức độ:** Thường / Quan trọng / Khẩn. Tin khẩn nổi bật màu đỏ.
- **Hiển thị:** ghim lên đầu; đính kèm ảnh và tệp; gắn link một biểu mẫu hoặc bài kiểm tra
  (nút "Làm bài" ngay trong tin).
- **Không có:** xác nhận đã đọc/đã nắm, bình luận, gửi theo nhóm.
- Khung soạn tin có dòng nhắc: *"Không đăng nội dung mật."*
- Thông báo đẩy làm ở GĐ 6 (đăng ký theo thiết bị, không gắn với người).

### 5.2 Biểu mẫu (chép từ `14c-survey.js`) — TRỌNG TÂM

Dùng cho: học tập (bài kiểm tra, cuộc thi), quán triệt, lấy ý kiến, thu thập thông tin, đơn trình báo.

**Giữ toàn bộ tính năng đang có:**
- 6 loại biểu mẫu, 11 dạng câu hỏi.
- Chia phần, rẽ nhánh, xáo trộn phương án.
- Điểm từng câu, máy tự chấm, chấm tay có nhận xét, link xem lại bài và điểm.
- Hạn nộp, giới hạn số phiếu.
- Bảng kết quả, thống kê, biểu đồ, in, AI tóm tắt kết quả.
- QR, poster QR, trình chiếu, thùng rác.

**Thêm hoặc sửa:**
- **Họ tên như Google Forms:** không có ô bắt buộc. Người soạn tự thêm câu hỏi họ tên, đơn vị… nếu muốn,
  hoặc để ẩn danh. Công tắc "Thu thập họ tên người trả lời" của module cũ vẫn giữ, **mặc định tắt**.
- **Lời nhắc ở trình soạn:**
  *"Không thu thập ngày sinh, cấp bậc, chức vụ, số điện thoại, thông tin quân số…"*.
  Biểu mẫu loại **trình báo** có thêm lời nhắc cho người gửi, ngay trên phiếu:
  *"Không ghi nội dung mật, thông tin quân số vào đơn."*
- **Ai làm được:**
  - mặc định ai có mã bài / link / QR là làm được;
  - người soạn bật được **"Chỉ người có mã đơn vị"**: phải nhập mã + mật khẩu đơn vị rồi mới làm.
- **Vào bài bằng mã ngắn:** 6 ký tự, chữ hoa và số, bỏ các ký tự dễ nhầm như O/0, I/1/L.
  Có ô "Nhập mã bài" ở trang đầu. Vẫn giữ link và QR.
- **Nhận biết người làm bài:** chỉ còn "Không nhận biết" và "Theo trình duyệt".
  Bỏ chế độ theo tài khoản Google. Giới hạn số lần làm tính theo trình duyệt.
- **Xáo trộn:**
  - xáo trộn phương án trong câu (đã có);
  - **xáo trộn thứ tự câu hỏi trong từng phần** (mới). Người soạn bật/tắt theo phần.
  - Mọi người làm **cùng một đề**, không bốc đề ngẫu nhiên riêng cho từng người.
- **Giới hạn thời gian làm bài** (tuỳ chọn, tính bằng phút):
  - có đồng hồ đếm ngược, hết giờ tự nộp;
  - giờ bắt đầu ghi lên máy chủ theo mã trình duyệt, nên tải lại trang không được tính lại giờ;
  - không bật thì làm như hiện nay.
- **Câu trả lời bằng con số ("đánh số"):** chấm theo **giá trị số** (1.000 = 1000 = 1000,0),
  cho đặt **sai số cho phép** tuỳ chọn.
- **Câu nối từ** (mới):
  - cột trái gồm các mục, cột phải gồm các mục ghép (hiển thị xáo trộn);
  - người làm ghép từng cặp;
  - chấm theo tỷ lệ số cặp đúng (đúng một phần thì được điểm một phần, như câu lưới).

### 5.3 Kết quả học tập của đơn vị

- Mỗi biểu mẫu giữ trang kết quả như module cũ: bảng câu trả lời, điểm, thống kê từng câu,
  câu nhiều người sai, AI tóm tắt.
- Thêm **trang tổng hợp** cho cán bộ, **chỉ theo từng bài**:
  - danh sách các bài kiểm tra / đợt học tập;
  - mỗi bài: số lượt làm, điểm trung bình, tỷ lệ đạt (ngưỡng đạt do người soạn đặt), câu sai nhiều nhất;
  - xu hướng qua thời gian;
  - xuất Excel / in.
- **Không** gom điểm của một người qua nhiều bài (mục 0).

### 5.4 Ngân hàng câu hỏi

- **Kho chung của đơn vị:** cán bộ tạo, sửa, xoá câu hỏi.
- **Kho cá nhân của cán bộ** (theo tài khoản Google của cán bộ).
- **Bộ đề:** nhóm câu hỏi theo chủ đề (chính trị, quân sự, pháp luật, quy định đơn vị…).
  Một bộ đề có nhiều câu, một câu thuộc được nhiều bộ.
- **Dạng câu:** dùng chung với biểu mẫu, gồm trắc nghiệm, đoạn văn ngắn, đoạn văn dài,
  câu trả lời bằng số, nối từ (và các dạng khác của biểu mẫu).
  Câu hỏi lưu kèm đáp án đúng và điểm gợi ý.
- **Ghép đề:** khi soạn bài kiểm tra, bấm "Lấy từ ngân hàng", lọc theo bộ đề hoặc chủ đề,
  tick chọn câu, chép vào biểu mẫu.
- **Góp ý câu hỏi:** chiến sĩ góp ý **ẩn danh** từng câu ở trang xem lại bài làm
  (sai đáp án, khó hiểu…). Cán bộ xem danh sách góp ý theo câu và đánh dấu đã xử lý.
- **AI soạn câu hỏi từ văn bản (chỉ cán bộ):**
  1. Đưa tài liệu vào (tệp hoặc dán chữ), AI đọc và soạn câu hỏi kèm đáp án.
  2. Cán bộ **xem lại**, sửa hoặc bỏ từng câu.
  3. Đưa vào ngân hàng (chung hoặc cá nhân, chọn bộ đề), hoặc đưa thẳng vào một biểu mẫu.

### 5.5 Thư viện tài liệu học tập

- Cán bộ tạo, sửa, xoá tài liệu. Tài liệu chia theo chủ đề: chính trị, quân sự, pháp luật,
  kỹ năng, quy định đơn vị…
- Tải lên PDF, Word, PowerPoint, Excel, ảnh. Máy đọc thành chữ (dùng lại bộ đọc tệp của Tập huấn)
  để tìm kiếm.
- Chiến sĩ (đã nhập mã đơn vị) đọc ngay trong app. Có **tìm theo tên** và
  **tìm từ khoá trong nội dung**, không phân biệt dấu, tô sáng chỗ khớp.
- **Cảnh báo mật:**
  - dòng cảnh báo luôn hiện ở trang thư viện và khung tải lên:
    **"Nghiêm cấm đưa tài liệu mật lên ứng dụng."**;
  - khi tải lên phải tick ô bắt buộc
    *"Tôi xác nhận tài liệu này không chứa nội dung mật"*, không tick thì không tải được.
- Từ một tài liệu có nút "Soạn câu hỏi bằng AI" (cán bộ), nối sang mục 5.4.

### 5.6 Tập huấn bằng AI (chép từ `19-training.js`)

Giữ như hoinongdan:
- cán bộ đưa tài liệu vào, AI soạn giáo án và câu hỏi;
- gửi link hoặc QR;
- học viên được AI kèm riêng rồi làm bài kiểm tra;
- cán bộ xem tiến độ.

Thay đổi so với hoinongdan:
- Đổi giọng điệu sang DQTV.
- AI đi qua hàm máy chủ (mục 3.4, ngoại lệ gia sư).
- Cảnh báo mật và ô tick xác nhận khi đưa tài liệu vào, như Thư viện.
- Tiến độ học viên **không gắn danh tính**. Họ tên chỉ có nếu học viên tự nhập.

## 6. Mô hình dữ liệu (dự kiến — chốt lại khi làm GĐ 0)

Realtime Database (dự án `so-tay-dqtv`):

```
system_config/admins/{emailKey}            — Admin hệ thống
system_config/ai_limits                     — hạn mức AI (GĐ 4)
ai_usage/...                                — bộ đếm token (chỉ máy chủ ghi)
users/{emailKey}                            — CHỈ cán bộ: đơn vị đã tham gia, thiết lập cá nhân
data/{wardId}/config                        — wardName, adminLevel, provinceType, provinceName,
                                              subAdminType, ownerEmail, accessCode (BẮT BUỘC),
                                              accessVersion, publicPerms, grants (chỉ cán bộ),
                                              deleted, createdAt
data/{wardId}/activityLog                   — nhật ký thao tác của cán bộ
news/{wardId}/{postId}                      — tin tức (type, level, pinned, attachments, linkedSurveyId)
surveys/{surveyId}                          — như hoinongdan (+ shortCode, unitOnly, timeLimitMin,
                                              shuffleQuestions theo phần, passScore)
survey_codes/{shortCode}                    — mã ngắn → surveyId
survey_responses/{surveyId}/{responseId}    — như hoinongdan
survey_respondents/{surveyId}/{browserKey}  — đếm số lần theo trình duyệt
survey_attempts/{surveyId}/{browserKey}     — giờ bắt đầu làm bài (giới hạn thời gian)
qbank/{wardId}/{questionId}                 — kho câu hỏi chung
qbank_personal/{emailKey}/{questionId}      — kho cá nhân của cán bộ
qsets/{wardId}/{setId}                      — bộ đề
qbank_feedback/{wardId}/{questionId}/{id}   — góp ý ẩn danh
library/{wardId}/{docId}                    — thông tin tài liệu (nhẹ, để liệt kê)
library_text/{wardId}/{docId}               — chữ đã đọc ra (nặng, để tìm kiếm, tải khi cần)
trainings/..., training_learners/...        — như hoinongdan (học viên không gắn danh tính)
```

KHÔNG có: `members`, `units`, `hamlets`, `feed_reads`, `feed_comments`, hồ sơ chiến sĩ.

Storage: `news_files/{wardId}/…`, `library_files/{wardId}/…`, `survey_uploads/{surveyId}/…`,
`training_files/{id}/…`.

Cần `.indexOn` cho `wardId`, `ownerEmail` ở `surveys` và `trainings` như hoinongdan.

## 7. Các giai đoạn

Nguyên tắc: mỗi giai đoạn xong và thử được trên bản xem trước rồi mới sang giai đoạn sau.
Mỗi giai đoạn (hoặc tính năng) làm trên một nhánh phụ riêng.

| GĐ | Nội dung | Xong khi |
|---|---|---|
| 0 | Dựng repo và Firebase (gói Spark), build + validate + workflow preview/deploy. Khung app: cán bộ đăng nhập Google, tạo mã đơn vị (mật khẩu bắt buộc, đổi mật khẩu), màn thiết lập chọn danh xưng, cấp quyền cán bộ, **không gian chiến sĩ** (nhập mã + mật khẩu, không tài khoản), môi trường tham quan, Admin hệ thống | Cán bộ tạo mã; chiến sĩ vào bằng mã + mật khẩu; đổi mật khẩu thì chiến sĩ phải nhập lại |
| 1 | Tin tức đơn vị (5.1) | Cán bộ soạn, ghim, đính kèm; chiến sĩ đọc |
| 2 | Biểu mẫu (5.2): chép module, họ tên tự do, lời nhắc, mã ngắn, "chỉ người có mã đơn vị", xáo trộn câu theo phần, giới hạn thời gian, câu số, câu nối từ. Gắn biểu mẫu vào tin tức | Tạo đề; chiến sĩ nhập mã bài làm bài; chấm điểm; xem kết quả |
| 3 | Ngân hàng câu hỏi (5.4, trừ AI) + trang tổng hợp kết quả theo bài (5.3) | Lấy câu từ ngân hàng vào đề; xem tổng hợp |
| 4 | Lên gói Blaze. Hàm AI máy chủ (chép từ hoinongdan sau khi bên đó xong), màn "Hạn mức và mức dùng AI", AI soạn câu hỏi từ văn bản, AI soạn đề, AI tóm tắt kết quả | Cán bộ dùng AI được; người chưa đăng nhập bị chặn ở máy chủ |
| 5 | Thư viện tài liệu (5.5), Tập huấn bằng AI (5.6) kèm ngoại lệ gia sư + App Check, cảnh báo mật | Đọc và tìm tài liệu; học viên học được với AI |
| 6 | Hoàn thiện web app: PWA (manifest, icon, cài lên màn hình, service worker), thông báo đẩy (FCM, theo thiết bị), trỏ tên miền `dqtv.sotay.org`, rà lỗi | Cài được lên điện thoại, nhận thông báo |
| 7 | Android: bọc bằng Capacitor, plugin đăng nhập Google native (cho cán bộ), xuất APK (Google Play nếu muốn, phí 25 USD một lần) | APK cài chạy được, dùng chung dữ liệu |
| 8 | iOS: Capacitor, tài khoản Apple Developer (99 USD/năm), build trên Mac hoặc dịch vụ build mây | Chạy trên iPhone |
| Sau cùng | Siết luật Firebase (Database + Storage) theo vai trò; kiểm tra mật khẩu mã đơn vị ở máy chủ; thêm cách đăng nhập khác nếu cần | |

## 8. Việc chủ dự án làm để bắt đầu GĐ 0

Claude sẽ viết hướng dẫn từng bước kèm vị trí nút khi bắt đầu.

1. Tạo repo GitHub **trống** `sotay99/app-so-tay-dqtv`.
2. Tạo dự án Firebase mã **`so-tay-dqtv`**. Bật:
   - Realtime Database (luật thử nghiệm, mở hoàn toàn);
   - Authentication với nhà cung cấp Google;
   - Storage;
   - Hosting.
3. Tạo web app trong dự án, gửi **bộ cấu hình web** (`apiKey`, `authDomain`, `databaseURL`,
   `projectId`, `storageBucket`, `messagingSenderId`, `appId`). Bộ này không phải bí mật.
4. Tạo **service account** cho GitHub Actions, cất vào GitHub Secrets của repo mới
   (tên `FIREBASE_SERVICE_ACCOUNT`, giống hoinongdan).
5. Sau khi có link xem trước đầu tiên: thêm tên miền xem trước vào
   Firebase Auth → Authorized domains.
6. Tên miền `dqtv.sotay.org`: để GĐ 6, thêm bản ghi DNS ở nơi quản lý `sotay.org`.

Khi repo có rồi, Claude tự thêm repo vào phiên (`add_repo`), chép tệp kế hoạch này sang
và bắt đầu dựng.

## 9. Quy ước làm việc (sẽ chép thành CLAUDE.md của repo mới)

- **Nguyên tắc mục 0 (không đưa quân số lên mạng) đứng trên mọi yêu cầu tính năng.**
- Trao đổi, chú thích mã, thông báo giao diện đều bằng **tiếng Việt**.
- **Không bao giờ hỏi về gộp nhánh và deploy.** Mặc định chưa được phép gộp vào `main`.
  Xong tính năng thì dừng ở nhánh phụ và đưa link xem trước, không kèm câu hỏi gộp.
  Chỉ gộp khi chủ dự án nói ra bằng lời trong đúng phiên đó.
- Bàn giao ngắn gọn: "Đây là link xem trước: https://so-tay-dqtv--<nhánh>-<mã>.web.app".
- Sau khi được phép gộp: theo dõi GitHub Actions tới kết quả cuối và báo kết quả thật.
  Lỗi sau deploy thì `git revert` commit gộp rồi đẩy `main`, không dùng nút rollback của Firebase Console.
- Không tạo Pull Request trừ khi được yêu cầu. Không hứa xoá nhánh (môi trường chặn).
- Trước khi đẩy code phải chạy đủ build và mọi script `validate-*.js`, xanh hết.
  Kiểm tra bằng regex đỏ vì đổi tên thì sửa mẫu trong tệp kiểm tra, không xoá mục.
- Giữ `index.html` mỏng. Danh xưng hành chính luôn động (mục 3.3).
- Thêm phần mới vào cuối manifest thì chuyển `boot()` và `})();` xuống cuối phần đó.
- Không bao giờ để khoá AI trong trình duyệt hoặc database (mục 3.4).

## 10. Nguồn tham khảo

- Bảng tính ý tưởng: Google Sheet "APP DÂN QUÂN TỰ VỆ" (6 module gốc: Tin tức, Nhóm Facebook,
  Học về luật/kỹ năng, Khảo sát/kiểm tra, Ngân hàng câu hỏi, Thông tin người dùng).
  Đã bỏ Tin tức web, Nhóm Facebook và Thông tin người dùng; thêm Tin tức đơn vị và Kết quả học tập.
  Cột báo giá bỏ qua.
- Repo hoinongdan: `src/js/app/14c-survey.js`, `19-training.js`, `19a-training-sample.js`,
  lõi `01`–`07`, `CLAUDE.md`, `scripts/`, `.github/workflows/`.
- Kế hoạch nâng cấp AI của hoinongdan (6 giai đoạn: Secret Manager, hàm `aiGemini`, `callAI` dùng chung,
  giảm token, ngoại lệ gia sư + App Check, dọn dẹp). App DQTV làm theo kiến trúc đích của kế hoạch này.
- Bản đề xuất trình cấp trên (Word, 2 trang): Google Drive "So-tay-DQTV-De-xuat-ban-3.docx" (bản mới nhất).

## 11. Lịch sử thay đổi

- **11/2026:** chốt kế hoạch ban đầu.
- **02/12/2026:** theo ý kiến cấp trên, **bỏ mọi tính năng liên quan đến quân số**: hồ sơ, danh sách,
  cây đơn vị, duyệt chiến sĩ, đã đọc/đã nắm, ai chưa làm. Chiến sĩ không còn tài khoản, vào bằng
  mã đơn vị + mật khẩu (bắt buộc). Bảng tin đổi thành Tin tức chỉ đọc. Trọng tâm là Biểu mẫu và
  Kết quả học tập. Thêm cảnh báo cấm tài liệu mật. Bỏ danh mục ấp/thôn.
- **02/12/2026 (sau):** đổi slogan thành "Học mọi lúc – Quán triệt mọi nơi"; thêm danh sách lĩnh vực ứng dụng
  (bản đề xuất có mục 3 "Ứng dụng vào các lĩnh vực").

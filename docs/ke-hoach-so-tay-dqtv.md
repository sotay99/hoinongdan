# Kế hoạch app "Sổ tay Dân Quân Tự Vệ"

> Tài liệu chốt sau các buổi trao đổi với chủ dự án (11/2026).
> Đây là nguồn sự thật cho việc xây app. Khi bắt tay làm, đọc HẾT tệp này trước,
> làm đúng theo đây, không hỏi lại những điều đã chốt. Điều gì chưa có ở đây mới hỏi.
>
> Tạm lưu trong repo hoinongdan vì repo mới chưa tạo. Khi repo `sotay99/app-so-tay-dqtv`
> có rồi, chép tệp này sang đó (ví dụ `docs/ke-hoach.md`) và cập nhật ở đó từ đấy về sau.

---

## 1. Mục đích

App cho các đồng chí dân quân tự vệ (DQTV) cấp xã/phường:

- học tập kiến thức chính trị, quân sự, pháp luật, kỹ năng, quy định riêng của đơn vị;
- nhận thông báo, mệnh lệnh, lưu ý, nội dung quán triệt của chỉ huy đơn vị;
- làm bài kiểm tra, khảo sát, góp ý kiến, cung cấp thông tin, gửi đơn trình báo;
- được AI kèm học qua module Tập huấn.

Gần giống Google Forms, lấy mã nguồn từ module Biểu mẫu/Khảo sát của repo hoinongdan
(`src/js/app/14c-survey.js`) và module Tập huấn bằng AI (`src/js/app/19-training.js`).

- **Tên app:** Sổ tay Dân Quân Tự Vệ (tên ngắn: Sổ tay DQTV)
- **Chi phí:** chủ dự án tự làm cùng Claude, miễn phí. Bỏ qua cột "Báo giá" trong bảng
  tính ý tưởng gốc (Google Sheet "APP DÂN QUÂN TỰ VỆ").

## 2. Các quyết định đã chốt

| Chủ đề | Quyết định |
|---|---|
| Nền tảng | **Web app trước** (hoàn thiện, cài được lên màn hình điện thoại). Sau đó **bọc chính mã đó** bằng Capacitor thành app **Android**, cuối cùng là **iOS**. Cả ba dùng **chung một cơ sở dữ liệu**. Không viết lại bằng React Native. |
| Repo | Repo riêng: **`sotay99/app-so-tay-dqtv`** |
| Firebase | Dự án riêng, mã dự án **`so-tay-dqtv`**. Không dùng chung với hoinongdan. |
| Tên miền | **`dqtv.sotay.org`** (chắc chắn sẽ có, hiện chưa trỏ DNS). Trước đó dùng `so-tay-dqtv.web.app`. |
| Luật Firebase | Giai đoạn thử nghiệm: **mở hoàn toàn**. Siết lại khi hoàn thiện. |
| Đăng nhập | **Chỉ tài khoản Google** trước. Các cách đăng nhập khác tính sau. |
| Tổ chức | Nhiều xã/phường, **không có cấp huyện**, cấp trên là tỉnh/thành phố. |
| Mã đơn vị | Làm **y như mã xã của hoinongdan**: ai có tài khoản Google cũng tạo được mã mới và thành Chủ mã. |
| Cấp tỉnh | **Chỉ là tên hiển thị**, không có tài khoản hay màn hình riêng. |
| Danh xưng | Tỉnh/Thành phố, Xã/Phường, Ấp/Thôn/Khu phố là **danh xưng động** cho toàn app, như hoinongdan. |
| Cây đơn vị | Dưới xã có **Đại đội → Trung đội → Tiểu đội**, do **chỉ huy tạo sẵn**. Hồ sơ từng người để trống được các cấp này. |
| Ấp/Thôn | **Giữ** danh mục ấp/thôn/khu phố (nơi cư trú) như hoinongdan, độc lập với cây đơn vị. |
| Tham gia | Chiến sĩ nhập mã đơn vị, **chờ chỉ huy duyệt** rồi mới vào. |
| Admin hệ thống | Tài khoản Google của chủ dự án (khai báo ở `system_config/admins` khi dựng, KHÔNG ghi email vào mã nguồn). |
| Tin tức web / Nhóm Facebook | **Bỏ**, không làm. |
| Thay bằng | **Bảng tin đơn vị** (feed). |
| AI | Có. Dùng **khoá Gemini trả phí** của chủ dự án, một hàm AI máy chủ **dùng chung toàn app**. |
| Ai dùng AI soạn câu hỏi | **Chỉ cán bộ chỉ huy.** Chiến sĩ không được. |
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
  để đăng nhập Google được trên bản xem trước.

### 3.2 Chép gì từ hoinongdan

| Lấy | Bỏ |
|---|---|
| Lõi: đăng nhập Google, mã xã (đổi thành mã đơn vị), phân quyền hai lớp (`publicPerms` + `grants` đích danh), màn thiết lập ban đầu chọn danh xưng, danh mục ấp/thôn, giao diện chung (modal, toast, tab, `escapeHtml`, `render`), nhật ký hoạt động, thùng rác | Sổ vay vốn, phương án vay, thu–chi, biên lai, phê duyệt lãi, quyết toán, thực lực Hội, hồ sơ hội viên kiểu Hội, Trung tâm dữ liệu Drive (trừ phần đọc tệp cần cho Thư viện), Phòng họp, mẫu chi hội, chat "Chàng Nông dân", tạo bài tuyên truyền |
| Module Biểu mẫu `14c-survey.js` (gần nguyên vẹn) | |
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
Cây Đại đội/Trung đội/Tiểu đội là **tên cố định** (không cần danh xưng động).

### 3.4 AI — theo kiến trúc mới, KHÔNG theo kiểu cũ

Không làm kiểu cũ của hoinongdan (khoá để trong `system_config/ai_providers`, trình duyệt gọi thẳng
Gemini). Làm theo **kế hoạch nâng cấp AI của hoinongdan** ngay từ đầu:

- Khoá Gemini chỉ nằm trong **Secret Manager** (bí mật `GEMINI_API_KEY`) của dự án `so-tay-dqtv`.
  Mình đề xuất **tạo một khoá riêng** cho app này, cùng tài khoản trả tiền với hoinongdan.
- Một hàm máy chủ (kiểu `aiGemini`, đường dẫn `/api/ai`) **dùng chung toàn app**:
  - chỉ dùng Flash; lỗi 503/429 thì tự thử lại; giảm chế độ suy nghĩ; chữ chảy dần (streaming);
  - **xác minh đăng nhập thật**. Chưa đăng nhập thì trả câu
    "Đồng chí cần đăng nhập trước khi dùng tính năng này";
  - **hạn mức token thật cho từng người**, cộng **cầu dao tổng theo USD/ngày**;
  - **kiểm tra quyền ở máy chủ**: tính năng soạn câu hỏi bằng AI chỉ cho cán bộ chỉ huy;
  - luật database chặn trình duyệt tự sửa bộ đếm hạn mức.
- Trang học viên Tập huấn (không cần đăng nhập) dùng **ngoại lệ "gia sư"**:
  - máy chủ tự đọc bài học từ database và tự ghép câu lệnh;
  - mỗi tin tối đa 500 ký tự, lịch sử 12 lượt, câu trả lời tối đa 800 token, chỉ nhận chữ;
  - trần theo mã bài, theo thiết bị, theo IP; cầu dao riêng; bất thường thì tự khoá bài;
  - App Check (reCAPTCHA Enterprise).
- Có màn hình **"Hạn mức và mức dùng AI"** trong Cài đặt Admin: sửa hạn mức, xem token và tiền đã tốn hôm nay.
- **Thứ tự:** chờ hàm AI của hoinongdan làm xong và chạy ổn, rồi **chép thiết kế đó sang**,
  để hai app dùng chung một thiết kế.
- Dự án Firebase phải lên **gói Blaze** (vì Functions + Secret Manager), kèm cảnh báo ngân sách.
  Chỉ cần từ GĐ 4. GĐ 0–3 chạy trên gói miễn phí Spark.

## 4. Vai trò và quyền

| Vai trò | Ai | Quyền |
|---|---|---|
| Admin hệ thống | Chủ dự án | Xem mọi mã đơn vị, chỉnh hạn mức AI, xem mức dùng |
| Chủ mã | Người tạo mã đơn vị, thường là Chỉ huy trưởng Ban CHQS | Toàn quyền trong đơn vị, duyệt chiến sĩ, cấp quyền cán bộ, tạo cây đơn vị |
| Cán bộ chỉ huy | Chỉ huy phó, chính trị viên, đại đội/trung đội/tiểu đội trưởng… được Chủ mã cấp quyền | Đăng bảng tin, soạn đề, dùng AI, xem kết quả, quản lý tài liệu, theo từng module (quyền Không xem / Xem / Sửa như hoinongdan) |
| Chiến sĩ | Đã được duyệt | Xem bảng tin, xác nhận đã nắm, bình luận, làm bài, đọc tài liệu, học Tập huấn, dùng kho câu hỏi cá nhân (không có AI) |
| Chờ duyệt | Đã nhập mã nhưng chưa được duyệt | Chỉ thấy màn hình "Đang chờ chỉ huy duyệt" |

**Luồng tham gia:**
1. Đăng nhập Google.
2. Nhập mã đơn vị (kèm mật khẩu nếu mã có đặt).
3. Khai hồ sơ.
4. Chờ duyệt. Chỉ huy thấy danh sách chờ, bấm Duyệt hoặc Từ chối, và có thể gán đại đội/trung đội/tiểu đội lúc duyệt.
5. Được duyệt thì vào app.

## 5. Các module

### 5.1 Hồ sơ DQTV

Các trường:
- họ tên, ảnh đại diện, ngày sinh, số điện thoại, địa chỉ;
- `subAdminLabel()` nơi cư trú (chọn từ danh mục ấp/thôn);
- đơn vị: đại đội / trung đội / tiểu đội (để trống được);
- cấp bậc, chức vụ, loại dân quân (cơ động / tại chỗ / …), năm vào.

Chỉ huy:
- xem danh sách quân số, lọc theo đơn vị;
- thêm, xoá (cho rời đơn vị), sửa đơn vị của chiến sĩ;
- duyệt người chờ.

Chiến sĩ tự sửa hồ sơ của mình (trừ trường đơn vị do chỉ huy gán).

### 5.2 Bảng tin đơn vị (thay Tin tức)

- **Ai đăng:** chỉ huy (người có quyền sửa module Bảng tin).
- **Loại bài:** Thông báo / Mệnh lệnh / Lưu ý / Quán triệt.
- **Mức độ:** Thường / Quan trọng / Khẩn. Bài khẩn nổi bật màu đỏ.
- **Hiển thị:** ghim lên đầu; đính kèm ảnh và tệp.
- **Người nhận:** cả đơn vị, hoặc chọn từng đại đội / trung đội / tiểu đội.
- **"Đã đọc / Đã nắm":** chiến sĩ bấm xác nhận. Chỉ huy xem ai đã nắm và ai chưa
  (theo danh sách quân số của nhóm nhận).
- **Bình luận:** chiến sĩ được bình luận. Chỉ huy tắt được bình luận cho từng bài.
- **Gắn kèm:** bài đăng gắn được một bài kiểm tra hoặc biểu mẫu
  (ví dụ "Quán triệt nội dung X, làm bài kiểm tra trước ngày Y"), có nút "Làm bài" ngay trong bài.
- Thông báo đẩy làm ở GĐ 6.

### 5.3 Biểu mẫu / Khảo sát / Kiểm tra (chép từ `14c-survey.js`)

**Giữ toàn bộ tính năng đang có:**
- Loại biểu mẫu: kiểm tra, cuộc thi, khảo sát, lấy ý kiến, thu thập thông tin, thu thập đơn trình báo.
- 11 dạng câu hỏi.
- Chia phần, rẽ nhánh, xáo trộn phương án.
- Điểm từng câu, máy tự chấm, chấm tay có nhận xét, link xem lại bài và điểm.
- Hạn nộp, giới hạn số phiếu, giới hạn số lần mỗi người.
- Bảng kết quả, thống kê, biểu đồ, in.
- QR, poster QR, trình chiếu, thùng rác.

**Thêm hoặc sửa:**
- **Vào bài bằng mã ngắn:** 6 ký tự, chữ hoa và số, bỏ các ký tự dễ nhầm như O/0, I/1/L.
  Có ô "Nhập mã bài" ở trang chủ. Vẫn giữ link và QR.
- **Tự điền thông tin cá nhân** từ hồ sơ (họ tên, đơn vị, cấp bậc) thay cho ô gõ họ tên.
  Phiếu nộp gắn với tài khoản.
- **Mặc định chỉ chiến sĩ đã duyệt** trong đơn vị (hoặc nhóm nhận) làm được.
  Người tạo bật được **"Link công khai"** cho người ngoài, ví dụ lấy ý kiến nhân dân.
- **Người nhận:** cả đơn vị hoặc từng đại đội / trung đội / tiểu đội.
  Thống kê ai đã làm và ai chưa làm.
- **Xáo trộn:**
  - xáo trộn phương án trong câu (đã có);
  - **xáo trộn thứ tự câu hỏi trong từng phần** (mới). Người tạo bật/tắt theo phần.
  - Mọi người làm **cùng một đề**, không bốc đề ngẫu nhiên riêng cho từng người.
- **Giới hạn thời gian làm bài** (tuỳ chọn, tính bằng phút):
  - có đồng hồ đếm ngược, hết giờ tự nộp;
  - giờ bắt đầu ghi lên máy chủ, nên tải lại trang hay đổi máy cũng không được tính lại giờ;
  - không bật thì làm như hiện nay.
- **Câu trả lời bằng con số ("đánh số"):** chấm theo **giá trị số** (1.000 = 1000 = 1000,0),
  cho đặt **sai số cho phép** tuỳ chọn.
- **Câu nối từ** (mới):
  - cột trái gồm các mục, cột phải gồm các mục ghép (hiển thị xáo trộn);
  - người làm ghép từng cặp;
  - chấm theo tỷ lệ số cặp đúng (đúng một phần thì được điểm một phần, như câu lưới).

### 5.4 Ngân hàng câu hỏi (mới)

- **Kho chung của đơn vị:** cán bộ tạo, sửa, xoá câu hỏi.
- **Kho cá nhân:** mỗi người tự thêm câu hỏi của mình.
- **Bộ đề:** nhóm câu hỏi theo chủ đề (chính trị, quân sự, pháp luật, quy định đơn vị…).
  Một bộ đề có nhiều câu, một câu thuộc được nhiều bộ.
- **Dạng câu:** dùng chung với biểu mẫu, gồm trắc nghiệm, đoạn văn ngắn, đoạn văn dài,
  câu trả lời bằng số, nối từ (và các dạng khác của biểu mẫu).
  Câu hỏi lưu kèm đáp án đúng và điểm gợi ý.
- **Ghép đề:** khi soạn bài kiểm tra, bấm "Lấy từ ngân hàng", lọc theo bộ đề hoặc chủ đề,
  tick chọn câu, chép vào biểu mẫu.
- **Góp ý câu hỏi:** chiến sĩ gửi góp ý cho từng câu (sai đáp án, khó hiểu…).
  Cán bộ xem danh sách góp ý theo câu và đánh dấu đã xử lý.
- **AI soạn câu hỏi từ văn bản (chỉ cán bộ chỉ huy):**
  1. Đưa tài liệu vào (tệp hoặc dán chữ), AI đọc và soạn câu hỏi kèm đáp án.
  2. Cán bộ **xem lại**, sửa hoặc bỏ từng câu.
  3. Đưa vào ngân hàng (chung hoặc cá nhân, chọn bộ đề), hoặc đưa thẳng vào một biểu mẫu.

### 5.5 Thư viện tài liệu học tập (thay "Học về luật, kỹ năng")

- Cán bộ tạo, sửa, xoá tài liệu. Tài liệu chia theo chủ đề: chính trị, quân sự, pháp luật,
  kỹ năng, quy định đơn vị…
- Tải lên PDF, Word, PowerPoint, Excel, ảnh. Máy đọc thành chữ (dùng lại bộ đọc tệp của Tập huấn)
  để tìm kiếm.
- Chiến sĩ đọc tài liệu ngay trong app. Có **tìm theo tên** và **tìm từ khoá trong nội dung**,
  không phân biệt dấu, tô sáng chỗ khớp.
- Người nhận: cả đơn vị hoặc từng nhóm (như bảng tin).
- Từ một tài liệu có nút "Soạn câu hỏi bằng AI" (cán bộ), nối sang mục 5.4.

### 5.6 Tập huấn bằng AI (chép từ `19-training.js`)

Giữ như hoinongdan:
- cán bộ đưa tài liệu vào, AI soạn giáo án và câu hỏi;
- gửi link hoặc QR;
- học viên được AI kèm riêng rồi làm bài kiểm tra;
- cán bộ xem tiến độ.

Đổi giọng điệu sang DQTV. AI đi qua hàm máy chủ (mục 3.4, ngoại lệ gia sư).

### 5.7 AI tóm tắt kết quả

Giữ tính năng AI tóm tắt kết quả khảo sát/kiểm tra của module Biểu mẫu. Chỉ cán bộ dùng.

## 6. Mô hình dữ liệu (dự kiến — chốt lại khi làm GĐ 0)

Realtime Database (dự án `so-tay-dqtv`):

```
system_config/admins/{emailKey}            — Admin hệ thống
system_config/ai_limits                     — hạn mức AI (GĐ 4)
ai_usage/...                                — bộ đếm token (chỉ máy chủ ghi)
users/{emailKey}                            — danh sách đơn vị đã tham gia, thiết lập cá nhân
data/{wardId}/config                        — như hoinongdan: wardName, adminLevel, provinceType,
                                              provinceName, subAdminType, hamlets, ownerEmail,
                                              accessCode, publicPerms, grants, deleted, createdAt
                                              + units: cây Đại đội/Trung đội/Tiểu đội
data/{wardId}/members/{emailKey}            — hồ sơ DQTV + status: pending|approved|rejected|left
data/{wardId}/activityLog                   — nhật ký
feed/{wardId}/{postId}                      — bài đăng bảng tin (kèm audience, level, pinned, attachments, linkedSurveyId)
feed_reads/{wardId}/{postId}/{emailKey}     — xác nhận đã đọc/đã nắm
feed_comments/{wardId}/{postId}/{commentId} — bình luận
surveys/{surveyId}                          — như hoinongdan (+ shortCode, audience, timeLimitMin, shuffleQuestions theo phần)
survey_codes/{shortCode}                    — mã ngắn → surveyId
survey_responses/{surveyId}/{responseId}    — như hoinongdan
survey_respondents/{surveyId}/{key}         — như hoinongdan
survey_attempts/{surveyId}/{emailKey}       — giờ bắt đầu làm bài (giới hạn thời gian)
qbank/{wardId}/{questionId}                 — kho câu hỏi chung
qbank_personal/{emailKey}/{questionId}      — kho cá nhân
qsets/{wardId}/{setId}                      — bộ đề
qbank_feedback/{wardId}/{questionId}/{id}   — góp ý câu hỏi
library/{wardId}/{docId}                    — thông tin tài liệu (nhẹ, để liệt kê)
library_text/{wardId}/{docId}               — chữ đã đọc ra (nặng, để tìm kiếm, tải khi cần)
trainings/..., training_learners/...        — như hoinongdan
```

Storage: `feed_files/{wardId}/…`, `library_files/{wardId}/…`, `survey_uploads/{surveyId}/…`,
`training_files/{id}/…`, `avatars/{emailKey}/…`.

Cần `.indexOn` cho `wardId`, `ownerEmail` ở `surveys` và `trainings` như hoinongdan.

## 7. Các giai đoạn

Nguyên tắc: mỗi giai đoạn xong và thử được trên bản xem trước rồi mới sang giai đoạn sau.
Mỗi giai đoạn (hoặc tính năng) làm trên một nhánh phụ riêng.

| GĐ | Nội dung | Xong khi |
|---|---|---|
| 0 | Dựng repo và Firebase (gói Spark), build + validate + workflow preview/deploy. Khung app: đăng nhập Google, tạo/tham gia mã đơn vị, màn thiết lập chọn danh xưng, danh mục ấp/thôn, cây đơn vị, phân quyền, hồ sơ DQTV, duyệt chiến sĩ, danh sách quân số, môi trường tham quan, Admin hệ thống | Đăng nhập, tạo mã, chiến sĩ xin vào, chỉ huy duyệt chạy được trên bản xem trước |
| 1 | Bảng tin đơn vị (5.2) | Đăng bài, ghim, người nhận theo nhóm, đã nắm, bình luận |
| 2 | Biểu mẫu/Kiểm tra (5.3): chép module, mã ngắn, tự điền hồ sơ, chỉ thành viên + tuỳ chọn link công khai, người nhận theo nhóm, xáo trộn câu theo phần, giới hạn thời gian, câu số, câu nối từ. Gắn bài kiểm tra vào bảng tin | Tạo đề, chiến sĩ nhập mã làm bài, chấm điểm, xem kết quả |
| 3 | Ngân hàng câu hỏi (5.4, trừ AI): kho chung, kho cá nhân, bộ đề, ghép đề, góp ý | Lấy câu từ ngân hàng vào đề |
| 4 | Lên gói Blaze. Hàm AI máy chủ (chép từ hoinongdan sau khi bên đó xong), màn "Hạn mức và mức dùng AI", AI soạn câu hỏi từ văn bản, AI soạn đề, AI tóm tắt kết quả | Cán bộ dùng AI được; chiến sĩ và người chưa đăng nhập bị chặn ở máy chủ |
| 5 | Thư viện tài liệu (5.5), Tập huấn bằng AI (5.6) kèm ngoại lệ gia sư + App Check | Đọc và tìm tài liệu; học viên học được với AI |
| 6 | Hoàn thiện web app: PWA (manifest, icon, cài lên màn hình, service worker), thông báo đẩy (FCM), trỏ tên miền `dqtv.sotay.org`, rà lỗi | Cài được lên điện thoại, nhận thông báo |
| 7 | Android: bọc bằng Capacitor, plugin đăng nhập Google native, xuất APK (Google Play nếu muốn, phí 25 USD một lần) | APK cài chạy được, dùng chung dữ liệu |
| 8 | iOS: Capacitor, tài khoản Apple Developer (99 USD/năm), build trên Mac hoặc dịch vụ build mây | Chạy trên iPhone |
| Sau cùng | Siết luật Firebase (Database + Storage) theo vai trò; thêm cách đăng nhập khác nếu cần | |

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
  Hai module đầu đã bỏ, đổi thành Bảng tin. Cột báo giá bỏ qua.
- Repo hoinongdan: `src/js/app/14c-survey.js`, `19-training.js`, `19a-training-sample.js`,
  lõi `01`–`07`, `CLAUDE.md`, `scripts/`, `.github/workflows/`.
- Kế hoạch nâng cấp AI của hoinongdan (6 giai đoạn: Secret Manager, hàm `aiGemini`, `callAI` dùng chung,
  giảm token, ngoại lệ gia sư + App Check, dọn dẹp). App DQTV làm theo kiến trúc đích của kế hoạch này.

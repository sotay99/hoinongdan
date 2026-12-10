# Máy chủ AI `aiGemini` / `aiTroGiang` — hướng dẫn chuẩn bị, thử và dọn dẹp

```
Trình duyệt (app)  ──(đăng nhập Google)──>  aiGemini trên Cloud Run (giữ khoá)  ──>  Gemini
Trang học viên     ──(không đăng nhập)───>  aiTroGiang (máy chủ tự dựng lời dặn) ──>  Gemini
```

- Khoá Gemini CHỈ nằm ở **Secret Manager** (bí mật tên `GEMINI_API_KEY`). Không
  nằm trong code, không nằm trong database, trình duyệt không bao giờ thấy.
- Hàm `aiGemini` nằm trong `functions/ai-gemini.js`, tự triển khai bằng GitHub
  Actions khi gộp vào `main`. Trên Cloud Console nó hiện là một dịch vụ Cloud Run
  tên `aigemini`, vùng Singapore (`asia-southeast1`).
- Địa chỉ: `https://asia-southeast1-congtachoinongdan.cloudfunctions.net/aiGemini`
- Bộ đếm hạn mức lưu ở **Firestore** (`ai_usage_days`), chỉ máy chủ đọc/ghi được.

Mọi bước dưới đây làm được bằng trình duyệt trên máy tính bảng. Luôn để ý góc trên
cùng của Google Cloud Console đang chọn đúng dự án **congtachoinongdan**.

---

## GIAI ĐOẠN 0 — Chuẩn bị (làm theo đúng thứ tự)

### Bước 1 — Tạo cơ sở dữ liệu Firestore (để đếm hạn mức)

1. Mở `https://console.firebase.google.com/project/congtachoinongdan/firestore`
2. **Nếu thấy nút "Tạo cơ sở dữ liệu" (Create database):**
   - Phiên bản (Edition): **Standard**.
   - Mã cơ sở dữ liệu (Database ID): để nguyên **(default)**.
   - Vị trí (Location): chọn **asia-southeast1 (Singapore)**. Chọn rồi không đổi
     được nữa, nhưng vị trí nào cũng chạy được — Singapore cho nhanh.
   - Chế độ: chọn **Chế độ sản xuất (Production mode)** — luật mặc định cấm mọi
     trình duyệt đọc/ghi. Đây CHÍNH LÀ điều ta muốn: chỉ máy chủ đếm được hạn mức,
     người dùng không tự xoá số đếm của mình được.
   - Bấm **Tạo**.
3. **Nếu Firestore đã có sẵn từ trước** (dự án này ĐÃ có — luật hiện tại chỉ mở cho
   `system_knowledge`, `communes/.../shared_notes`, `users/.../super_notes`): **không
   cần làm gì**. Bộ sưu tập `ai_usage_days` không khớp luật nào nên trình duyệt tự
   động bị cấm — đúng điều ta muốn. **Đừng thêm luật nào cho `ai_usage_days`**, và
   đừng thêm luật "bắt mọi đường dẫn" kiểu `match /{document=**}`.

### Bước 2 — Bật các API cần thiết

Mở lần lượt từng địa chỉ dưới đây. Trang nào hiện nút **Bật (Enable)** thì bấm;
hiện **Quản lý (Manage)** nghĩa là đã bật sẵn, bỏ qua.

1. Secret Manager:
   `https://console.cloud.google.com/apis/library/secretmanager.googleapis.com?project=congtachoinongdan`
2. Cloud Run Admin:
   `https://console.cloud.google.com/apis/library/run.googleapis.com?project=congtachoinongdan`
3. Eventarc:
   `https://console.cloud.google.com/apis/library/eventarc.googleapis.com?project=congtachoinongdan`
4. Cloud Build:
   `https://console.cloud.google.com/apis/library/cloudbuild.googleapis.com?project=congtachoinongdan`
5. Artifact Registry:
   `https://console.cloud.google.com/apis/library/artifactregistry.googleapis.com?project=congtachoinongdan`

(Số 4, 5 gần như chắc chắn đã bật sẵn vì các hàm cũ như biên lai đang chạy.)

### Bước 3 — Cất khoá Gemini mới vào Secret Manager

1. Mở `https://console.cloud.google.com/security/secret-manager?project=congtachoinongdan`
2. Bấm **+ Tạo bí mật (Create secret)**.
3. **Tên (Name):** gõ đúng `GEMINI_API_KEY` (chữ hoa, gạch dưới, không dấu cách).
4. **Giá trị bí mật (Secret value):** dán khoá Gemini mới (chuỗi bắt đầu bằng `AIza...`).
   Cẩn thận không dính dấu cách hay xuống dòng thừa ở đầu/cuối.
5. Các mục khác để nguyên mặc định → bấm **Tạo bí mật**.

**Không** gửi khoá cho Claude, **không** dán khoá vào màn hình "Cấu hình AI" cũ trong
app, **không** dán vào bất kỳ đâu khác.

*(Không bắt buộc — có thể BỎ QUA hẳn)* Hạn chế khoá Gemini chỉ dùng được cho Gemini.

⚠️ **Tuyệt đối không sửa khoá "Browser key (auto created by Firebase)"** trong dự án
`congtachoinongdan`. Đó KHÔNG phải khoá Gemini — đó là khoá Firebase mà app dùng để
đăng nhập, đọc dữ liệu... Hạn chế nhầm khoá đó là cả app hỏng.

Khoá Gemini nằm ở **dự án riêng mà Google AI Studio tạo ra** (tên thường dạng
`gen-lang-client-...`). Muốn hạn chế thì: mở `https://aistudio.google.com/apikey` →
xem khoá mới thuộc dự án nào → trên Cloud Console đổi sang ĐÚNG dự án đó (nút chọn dự
án ở góc trên) → **APIs & Services → Credentials** → bấm vào khoá → **API
restrictions → Restrict key** → chỉ chọn **Generative Language API** → **Save**.
Khoá tạo từ AI Studio thường đã được giới hạn sẵn như vậy, nên bỏ qua bước này cũng không sao.

### Bước 4 — Cấp quyền cho tài khoản triển khai của GitHub Actions

GitHub Actions đang dùng một **tài khoản dịch vụ** (service account) để triển khai.
Lần này nó cần thêm quyền: đọc bí mật `GEMINI_API_KEY` để gắn vào hàm, và mở hàm
cho app gọi được.

1. Mở `https://console.cloud.google.com/iam-admin/iam?project=congtachoinongdan`
2. Tìm dòng tài khoản dịch vụ dùng cho GitHub Actions. Dự án này KHÔNG có tài khoản
   `github-action-...`; nhiều khả năng GitHub Actions đang dùng khoá của
   **`firebase-adminsdk-fbsvc@congtachoinongdan.iam.gserviceaccount.com`**
   (tài khoản duy nhất do người tạo ra, ngoài các tài khoản mặc định của Google).
3. Bấm **bút chì** ở dòng `firebase-adminsdk-fbsvc` để xem vai trò của nó:
   - Nếu có **Chủ sở hữu (Owner)** → không cần làm gì thêm, sang Bước 5.
   - Nếu không: bấm biểu tượng **bút chì** ở dòng đó → **+ Thêm vai trò khác** và
     thêm từng vai trò còn thiếu trong 3 vai trò sau, rồi bấm **Lưu**:
     - **Quản trị viên Trình quản lý bí mật** (Secret Manager Admin)
     - **Quản trị viên Cloud Run** (Cloud Run Admin)
     - **Người dùng tài khoản dịch vụ** (Service Account User) — thường đã có sẵn

### Bước 5 — Bật cảnh báo ngân sách (email báo khi tiêu nhiều)

Tiền Gemini tính vào **dự án chứa khoá Gemini** (dự án anh/chị lấy khoá trong Google
AI Studio) — có thể khác dự án `congtachoinongdan`.

1. Mở `https://console.cloud.google.com/billing` → chọn tài khoản thanh toán đang
   trả tiền cho khoá Gemini.
2. **Ngân sách và cảnh báo (Budgets & alerts)** → **Tạo ngân sách (Create budget)**.
3. Phạm vi (Scope): chọn đúng dự án chứa khoá Gemini.
4. Số tiền: ví dụ **20 USD/tháng**.
5. Ngưỡng cảnh báo: 50%, 90%, 100% → nhận email.
6. Lưu.

Lưu ý: cảnh báo ngân sách **chỉ gửi email**, không tự cắt chi tiêu. Lớp chặn thật
là **cầu dao tổng 2 USD/ngày** trong máy chủ `aiGemini`.

### Bước 6 — CHƯA đụng vào khoá cũ

Giữ nguyên khoá cũ và màn hình "Cấu hình AI" cũ — app hiện tại vẫn đang dùng chúng.
Chỉ xoá ở Giai đoạn 5, khi app mới đã chạy ổn.

**Xong Giai đoạn 0 → báo Claude**, kèm bất cứ điều gì khác với mô tả ở trên.

---

## GIAI ĐOẠN 1 — Thử máy chủ sau khi gộp

Gộp nhánh chứa `functions/ai-gemini.js` vào `main` thì GitHub Actions tự triển khai
(mất khoảng 3–6 phút). Lúc này app CHƯA gọi tới máy chủ mới — app vẫn chạy y như cũ.

### Thử 1 — Máy chủ đã chạy chưa

Mở bằng trình duyệt:
`https://asia-southeast1-congtachoinongdan.cloudfunctions.net/aiGemini`

Đúng thì thấy:
```json
{"ma":"CHI_NHAN_POST","loi":"Máy chủ AI đang chạy. Địa chỉ này chỉ nhận yêu cầu POST từ app."}
```

### Thử 2 — Người chưa đăng nhập có bị chặn không

1. Mở **hoppscotch.io**.
2. Chọn **POST**, dán địa chỉ ở Thử 1 vào ô URL.
3. Tab **Body** → chọn kiểu **application/json** → dán:
   ```json
   {"action":"thu","contents":[{"role":"user","parts":[{"text":"Xin chào"}]}]}
   ```
4. **Không** thêm header Authorization nào. Bấm **Send**.

Đúng thì thấy mã **401** và:
```json
{"ma":"CAN_DANG_NHAP","loi":"Đồng chí cần đăng nhập trước khi dùng tính năng này."}
```

Thấy đúng hai kết quả trên là máy chủ đã chạy và đã chặn người chưa đăng nhập. Phép
thử có đăng nhập thật (gọi được Gemini) làm ở Giai đoạn 2, ngay trong app.

---

## Hạn mức

Admin tối cao sửa ngay trên app: **Cài đặt Admin → khung 🤖 AI → Hạn mức và mức
dùng AI → ⚙️ Hạn mức hiện tại**. Lưu ở Firestore `ai_cau_hinh/han_muc`, có hiệu lực
trong khoảng 1 phút. Mỗi số bị kẹp trong khoảng an toàn (`HAN_MUC_KHOANG` trong
`functions/ai-gemini.js`), gõ nhầm số quá lớn máy chủ tự hạ xuống. Mặc định:

| Hạn mức | Giá trị |
|---|---|
| Mỗi người đã đăng nhập / ngày | 80 lượt, 500.000 token gửi lên, 50.000 token trả về |
| Cầu dao tổng cả hệ thống / ngày | 2 USD (tính theo giá ước tính, cố ý lấy mức cao) |
| Cầu dao riêng trợ giảng học viên / ngày | 0,3 USD |
| Trợ giảng: mỗi học viên / mỗi địa chỉ IP / mỗi bài | 60 / 150 / 800 lượt mỗi ngày (sửa ở `TRO_GIANG`) |
| Model | `gemini-flash-latest`, tắt "suy nghĩ" mặc định |

Ngày tính theo giờ Việt Nam. Bộ đếm: `ai_usage_days/{ngày}/users/{uid}` (người đăng
nhập) và `ai_tro_giang_days/{ngày}/{khoa|hoc_vien|ip}` (học viên; IP chỉ lưu dạng
băm). Chỉ máy chủ đọc/ghi.

---

## GIAI ĐOẠN 4 — Trợ giảng cho học viên tập huấn (ngoại lệ hẹp)

Học viên vào `/taphuan/<mã>` không cần đăng nhập. Trình duyệt chỉ gửi mã bài, mã
học viên, thông tin xưng hô/tiến độ và các lượt chat bằng chữ tới `aiTroGiang`.
Máy chủ tự đọc bài trong `trainings/<mã>`, tự dựng lời dặn trợ giảng, và từ chối
nếu bài đã đóng/hết hạn/chưa soạn xong. Bài mẫu (chỉ có trong mã app) và cán bộ
bấm "xem thử" vẫn đi đường `aiGemini` nên cần đăng nhập.

### Thử sau khi gộp

1. Mở `https://asia-southeast1-congtachoinongdan.cloudfunctions.net/aiTroGiang` →
   thấy `{"ma":"CHI_NHAN_POST", ...}`.
2. Mở link học viên của một bài đang mở bằng trình duyệt ẩn danh (không đăng nhập)
   → trò chuyện được với trợ giảng.
3. Đóng liên kết bài đó trong app → học viên gửi tin nhắn thì thấy "Lớp tập huấn
   này hiện không mở, trợ giảng AI tạm nghỉ."

### App Check — cho MỌI lượt gọi AI (AI trong app + trợ giảng học viên)

App Check chứng minh lượt gọi đến từ ĐÚNG trang của app trên một trình duyệt thật
(reCAPTCHA Enterprise). Nó KHÔNG thay đăng nhập: AI trong app vẫn bắt buộc đăng nhập
Google thật; App Check là lớp thứ hai.

1. ĐÃ LÀM: tạo khoá reCAPTCHA Enterprise loại Website (tên miền `hoinongdan.sotay.org`,
   `congtachoinongdan.web.app`, `congtachoinongdan.firebaseapp.com`), gắn vào Firebase
   Console → App Check → web app. Khoá trang (CÔNG KHAI) nằm ở `AI_APP_CHECK_SITE_KEY`
   trong `src/js/app/08-ai-services.js`.
2. Trình duyệt: `callAI` (mọi tính năng AI) và `aiTroGiang` gửi kèm header
   `X-Firebase-AppCheck`. Thư viện App Check chỉ tải khi có người dùng AI lần đầu; KHÔNG tự
   làm mới mã chạy ngầm (chỉ xin mã khi gọi AI) để tiết kiệm lượt kiểm tra reCAPTCHA (gói
   miễn phí ~10.000 lượt/tháng). Không lấy được mã trong 4 giây thì gửi không kèm mã.
3. Máy chủ (`kiemTraAppCheck` trong `functions/ai-gemini.js`) có 2 công tắc trong hạn mức
   (Firestore `ai_cau_hinh/han_muc`): `batBuocAppCheckAi`, `batBuocAppCheckTroGiang`.
   - Tắt (mặc định) = **theo dõi**: thiếu/sai mã vẫn cho qua, chỉ đếm.
   - Bật = **bắt buộc**: thiếu/sai mã bị chặn (401 `THIEU_APP_CHECK` / `APP_CHECK_SAI`,
     người dùng được báo tải lại trang).
   - Các thao tác quản trị (xem mức dùng, sửa hạn mức, bật/tắt công tắc) được MIỄN App Check
     — để lỡ App Check trục trặc vẫn vào tắt được.
4. Theo dõi: Cài đặt Admin → 🤖 AI → 📊 Xem mức dùng hôm nay → **🛡️ App Check** (số lượt
   hợp lệ/thiếu mã/sai theo ngày, theo từng người; cả trợ giảng). Bộ đếm ở Firestore
   `ai_usage_days/{ngày}.appCheck`, `ai_usage_days/{ngày}/users/{uid}.appCheck`,
   `ai_tro_giang_days/{ngày}.appCheck`. Nhật ký Cloud Run cũng có `appCheck=hop_le|khong_co|sai`.
5. Khi vài ngày liền gần như 100% hợp lệ → Admin tối cao bấm **🔒 Bật bắt buộc** ngay trên
   app (có hiệu lực trong ~1 phút, không cần deploy). Có người dùng thật bị chặn → bấm
   **🔓 Tắt bắt buộc**.
6. Bản xem trước (`*--*.web.app`) không có trong danh sách tên miền nên không lấy được mã —
   bình thường (bản xem trước cũng không đăng nhập được).
7. KHÔNG bấm "Enforce" trong trang App Check của Firebase Console (nút đó áp lên cả
   Database/Firestore/Storage, sẽ chặn cả app). Việc bắt buộc nằm trong code máy chủ.

---

## GIAI ĐOẠN 5 — Dọn dẹp (làm SAU KHI app mới đã chạy ổn trên trang thật)

1. **Xoá khoá Gemini cũ**: `https://aistudio.google.com/apikey` → khoá cũ từng dán
   vào "Cấu hình AI" → **Delete**. Giữ lại khoá đang nằm trong Secret Manager
   (`GEMINI_API_KEY`). Không chắc khoá nào là khoá nào: Secret Manager →
   `GEMINI_API_KEY` → phiên bản mới nhất → **View secret value**, so 4 ký tự cuối.
2. **Xoá khoá của hãng khác** (OpenAI, Anthropic, DeepSeek...) nếu từng dán vào app:
   vào trang quản lý khoá của từng hãng và xoá/thu hồi.
3. **Xoá dữ liệu cấu hình AI cũ trong Realtime Database**: Firebase Console →
   **Realtime Database → Data** → nút `system_config` → `ai_providers` → dấu ⋮ →
   **Delete**. App mới không còn đọc nút này.
4. **Soát quy tắc Realtime Database**: tab **Rules**, nếu còn khối `ai_providers`
   dưới `system_config` thì xoá khối đó rồi **Publish**.
5. TUYỆT ĐỐI không đụng **"Browser key (auto created by Firebase)"** ở
   **APIs & Services → Credentials** — đó là khoá Firebase của app, xoá là app chết.

## Ai được dùng AI (👥) và model thật (🧠)

Màn hình **Cài đặt Admin → 🤖 AI** có thêm 2 mục:

- **👥 Ai được dùng AI** — công tắc `chiTaiKhoanCoMaXa` (Firestore `ai_cau_hinh/han_muc`, mặc định BẬT).
  Khi bật, máy chủ `aiGemini` chỉ phục vụ tài khoản là **Chủ mã** hoặc có tên trong **danh sách chia sẻ**
  (`grants`) của một mã định danh chưa bị xoá (`data/{mã}/config`), cùng các Admin. Tài khoản khác nhận câu
  báo "AI chỉ dành cho tài khoản đã tạo hoặc tham gia một mã định danh…" và KHÔNG tốn token. Kết quả được
  nhớ 10 phút (được) / 1 phút (bị chặn). Danh sách tài khoản bị chặn trong ngày hiện ngay tại mục này
  (Firestore `ai_usage_days/{ngày}/bi_chan`). Cán bộ thật bị chặn nhầm: Admin tối cao bấm **Tắt tạm**.
  Lưu ý: khi Realtime Database còn mở ghi công khai, lớp này chặn được người lạ đăng nhập tình cờ nhưng
  chưa chặn được kẻ cố tình tự dựng dữ liệu giả — thiệt hại tối đa vẫn do cầu dao tổng mỗi ngày giới hạn.
- **🧠 Model Google đang trả lời** — tên model THẬT Google báo lại sau mỗi lượt (`modelVersion`), đếm theo
  ngày (`ai_usage_days/{ngày}.model`). Máy chủ gọi bí danh `gemini-flash-latest`, Google có thể chuyển bí
  danh sang model khác bất cứ lúc nào. Khi mục này báo **⚠️ có đổi model**: đối chiếu giá mới ở
  `https://ai.google.dev/pricing` với `CAU_HINH.gia` trong `functions/ai-gemini.js`, và thử lại vài tính
  năng AI chính.

## Khi có lỗi

- Hàm báo "Máy chủ AI chưa sẵn sàng (chưa đọc được bộ đếm hạn mức)" → chưa tạo
  Firestore (Bước 1).
- Hàm báo "Máy chủ AI đang gặp sự cố cấu hình" → khoá trong `GEMINI_API_KEY` sai,
  bị thu hồi, hoặc dự án chứa khoá hết tiền/chưa bật thanh toán.
- Xem nhật ký: `https://console.cloud.google.com/run?project=congtachoinongdan` →
  dịch vụ `aigemini` → tab **Nhật ký (Logs)**. Mỗi lượt gọi có một dòng
  `[aiGemini] <uid> <tính năng> gửi=... trả=... usd=...` — không ghi nội dung trò chuyện.

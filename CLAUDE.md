# Quy ước làm việc

## Kiến trúc — đọc trước khi sửa

Toàn bộ mã ứng dụng nằm trong MỘT hàm bọc (IIFE): mở ở `01-foundation.js`,
đóng ở cuối phần CUỐI CÙNG trong `src/js/app/manifest.json`. Khi thêm phần
mới vào cuối manifest, phải chuyển khối khởi động `boot()` cùng dấu `})();`
xuống cuối phần đó. Bỏ qua bước này thì phần mới không truy cập được
`state`, `render`, `escapeHtml` và sẽ ném ReferenceError khi chạy.
`scripts/validate-bundle-scope.js` canh lỗi này.

Thư mục `public/` do build sinh ra, không được theo dõi trong git.

## Giữ index.html mỏng

Mỗi lần thêm/sửa/xoá tính năng, hạn chế tối đa việc làm `index.html` phình ra.
Dồn thay đổi vào `src/css/`, `src/js/` và các tệp liên quan. Tệp gốc chỉ nên đổi
khi thật sự cần (vân tay tài nguyên do build sinh, thẻ meta, thẻ script/link).
Giữ nó mỏng thì dễ soát lỗi và an toàn hơn.

## Danh xưng hành chính là ĐỘNG

Màn hình thiết lập ban đầu BẮT BUỘC chọn ba loại địa danh, nên không mã xã nào
thiếu chúng. Tuyệt đối không viết chết chữ "Tỉnh", "Xã", "Ấp" trong giao diện —
luôn gọi hàm:

- `provinceLevelLabel()` / `provinceLevelLabelLower()` — Tỉnh hoặc Thành phố
- `adminLevelLabel()` / `adminLevelLabelLower()` — Xã hoặc Phường
- `subAdminLabel()` / `subAdminLabelLower()` — Ấp/Khu phố/Thôn/...

Riêng "Nguồn vay": giá trị LƯU trong Firebase vẫn là chuỗi gốc
`'Cấp tỉnh/thành phố'`; chỉ phần hiển thị mới đổi, qua `fundSourceDisplay()`.
Đổi giá trị lưu sẽ phá dữ liệu cũ và các phép so khớp chuỗi.

## AI — mọi lượt gọi đi qua máy chủ

- Mọi tính năng AI trong app gọi `callAI()` (`08-ai-services.js`) → máy chủ
  `aiGemini` (`functions/ai-gemini.js`). KHÔNG gọi thẳng Gemini/OpenAI/... từ trình
  duyệt, KHÔNG thêm ô dán API Key, KHÔNG thêm chọn model.
- Khoá Gemini CHỈ nằm ở Secret Manager (`GEMINI_API_KEY`). Không bao giờ đưa khoá vào
  code, database, tin nhắn; không bảo người dùng gửi khoá cho Claude. Không đụng
  "Browser key (auto created by Firebase)".
- App Check (reCAPTCHA Enterprise) gửi kèm MỌI lượt gọi AI (`callAI`, `aiTroGiang`) — lớp thứ hai, KHÔNG
  thay đăng nhập. Bắt buộc hay chỉ theo dõi do 2 công tắc Admin tối cao bật trên app (Cài đặt Admin → 🤖 AI →
  🛡️ App Check); thao tác quản trị được miễn. KHÔNG bấm "Enforce" trong Firebase Console.
- Máy chủ `aiGemini` chỉ phục vụ tài khoản thuộc một mã định danh (Chủ mã / có tên trong `grants`) hoặc Admin —
  công tắc `chiTaiKhoanCoMaXa` (mặc định bật, Admin tối cao tắt tạm được). Màn hình 🤖 AI hiện cả tên model
  THẬT Google trả lời (bí danh `gemini-flash-latest` có thể đổi) — đổi model thì soát lại `CAU_HINH.gia`.
- Chưa đăng nhập Google thật (kể cả khách tham quan) thì KHÔNG được dùng AI — câu báo:
  "Đồng chí cần đăng nhập trước khi dùng tính năng này." (`AI_CAN_DANG_NHAP`).
- Môi trường tham quan: `callAI()` KHÔNG gọi máy chủ mà trả câu trả lời MẪU soạn sẵn (`08e-ai-tham-quan.js`,
  bảng `AI_TQ_MAU` theo `tinhNang`, đúng định dạng luồng đó chờ, có nhãn "Câu trả lời MẪU"). Thêm tính năng AI mới
  thì thêm câu mẫu vào đó; bước LƯU kết quả AI gọi `aiTqChanLuu()`. Mở giao diện AI dùng `aiDuocDung()` (đăng nhập
  HOẶC tham quan); người vào bằng mã xã/phường vẫn phải đăng nhập.
- Ngoại lệ hẹp duy nhất: trợ giảng trang học viên tập huấn → `aiTroGiang()` → máy chủ
  `aiTroGiang`; máy chủ tự dựng lời dặn từ `trainings/{mã}`, trình duyệt chỉ gửi chữ.
  Đừng mở rộng ngoại lệ này cho tính năng khác.
- Thêm tính năng AI mới: đặt `tinhNang` riêng (để thống kê) và thêm tên hiển thị vào
  `AI_TEN_TINH_NANG` (`14-accounting-settings-bootstrap.js`).
- Hạn mức sửa trên app (Cài đặt Admin → 🤖 AI). Xem `docs/ai-gemini-huong-dan.md`.
- Hướng dẫn sử dụng từng module bằng AI: `08c-huong-dan-module.js`. Module làm xong thì
  thêm vào `HD_MODULE_XONG` (chuyển khỏi `HD_MODULE_DANG_LAM`) — chỉ module trong
  `HD_MODULE_XONG` mới mở được khung hướng dẫn, còn lại báo "sắp có". Tài liệu hướng dẫn do
  Admin gắn "🎯 Module" trong Huấn luyện AI (trường `huongDanModule`, kế thừa theo thư mục).
- Phân tích dữ liệu từng module bằng AI ("📊 Đánh giá tổng quan về dữ liệu…"): `08d-phan-tich-du-lieu.js`, dùng
  chung khung chat của 08c (thẻ "💬 Hướng dẫn | 📊 Phân tích dữ liệu"). Chỉ module trong `PT_MODULE` mới có; module
  đã xong mà không có trong đó thì ẩn lựa chọn 📊. MỌI CON SỐ DO CODE TÍNH (số liệu tóm tắt + công cụ
  `thong_ke_du_lieu`/`liet_ke_du_lieu` chạy trong trình duyệt) — AI chỉ đọc. Không đưa CCCD, số điện thoại, số tài
  khoản, địa chỉ cụ thể vào bảng dữ liệu. Chat AI chính KHÔNG đọc dữ liệu module — chỉ đường sang nút 📊.

## Trước khi đẩy code

Chạy đủ và phải xanh hết:

```sh
node scripts/build-static.js
node scripts/validate-bundle-scope.js
node scripts/validate-static.js
node scripts/validate-drive-contract.js
node scripts/validate-phase-zero.js
```

`validate-drive-contract.js` và `validate-phase-zero.js` là "hợp đồng bằng
regex" — chúng chỉ kiểm tra một đoạn mã CÓ MẶT, không kiểm tra nó chạy đúng.
Đổi tên hàm hoặc sửa câu chữ tiếng Việt sẽ làm chúng đỏ; khi đó cập nhật lại
mẫu trong chính tệp kiểm tra, đừng xoá mục đi cho xanh.

## Quy trình làm việc — QUAN TRỌNG

### Không bao giờ hỏi về gộp nhánh và deploy

Mặc định là **CHƯA ĐƯỢC PHÉP** gộp lên `main` và deploy. Không hỏi
"có gộp không?", không đề nghị, không nhắc. Người dùng sẽ chủ động nói khi
nào muốn gộp. Chỉ gộp khi họ nói ra bằng lời, trong đúng phiên đó.

Kết thúc một tính năng thì dừng ở nhánh phụ và đưa link xem trước. Không
kèm câu hỏi về việc gộp.

### Cách bàn giao một tính năng đã xong

Làm trên nhánh phụ, đẩy lên, rồi báo ngắn gọn:

> Đây là link xem trước: https://congtachoinongdan--<tên-nhánh>-<mã>.web.app

Không cần giải thích dài dòng về cơ chế xem trước — người dùng đã hiểu rồi.

### Bản xem trước

Mỗi nhánh không phải `main` khi được đẩy lên sẽ tự sinh một Firebase Hosting
channel riêng (`.github/workflows/preview.yml`). Địa chỉ sinh ra từ tên nhánh
nên GIỮ NGUYÊN qua mọi lần đẩy của cùng nhánh đó; mỗi lần đẩy làm mới nội dung
và gia hạn thêm 7 ngày.

Mỗi nhánh chỉ chứa thay đổi của chính nó. Muốn xem nhiều tính năng cùng lúc
trên một trang thì phải tạo một nhánh gộp chứa cả chúng — nhánh đó có địa chỉ
xem trước riêng.

Trên bản xem trước không đăng nhập Google được (tên miền chưa được khai báo
trong Firebase Auth). Dùng nút "Môi trường tham quan" ở màn hình đầu để vào
xem với dữ liệu mẫu.

Bản xem trước chỉ có hosting, không có Cloud Function. Đường dẫn `/bienlai/**`
trên đó vẫn chạy function của production.

### Khi được cho phép gộp

Đẩy lên `main` là deploy thẳng ra production cho người dùng thật. Sau khi gộp,
theo dõi GitHub Actions tới khi có kết quả cuối và báo lại kết quả thật.

Nếu phát hiện lỗi sau khi deploy: `git revert` commit gộp rồi đẩy lên `main`,
Actions sẽ tự deploy lại bản cũ. Không dùng nút rollback trong Firebase Console
— nó chỉ đổi trang thật mà không đổi kho, khiến `main` và production lệch nhau.

### Các điểm khác

- Không tạo Pull Request trừ khi được yêu cầu.
- Xoá nhánh: môi trường chặn ở tầng chứng chỉ git (`git push --delete` trả về
  HTTP 403), bộ công cụ GitHub cũng không có hàm xoá nhánh. Người dùng phải tự
  xoá tại https://github.com/sotay99/hoinongdan/branches. Đừng hứa sẽ xoá.
- Không tự kiểm chứng được trang thật: proxy của môi trường chặn
  `hoinongdan.sotay.org` và cả `*.web.app`. Bằng chứng chỉ có thể lấy từ log
  Firebase; việc bấm thử phải nhờ người dùng.

## Ngôn ngữ

Người dùng trao đổi bằng tiếng Việt; trả lời bằng tiếng Việt. Chú thích mã
nguồn và thông báo giao diện đều bằng tiếng Việt — giữ nguyên quy ước đó.

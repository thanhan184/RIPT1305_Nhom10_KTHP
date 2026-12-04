# Kịch bản Demo trên Giao diện Portal & Chuẩn bị Vấn đáp

> Phụ trách: **Bùi Thị Vân Anh** (Mục 3.3 & Mục 8 trong bản phân công).

## 1. Chuẩn bị trước khi demo
Đảm bảo các dịch vụ khởi động theo đúng thứ tự:
1. **Academic API**: `cd academic-api && npm start` → chạy tại `http://localhost:3001`
2. **Finance API**: `cd finance-api && npm start` → chạy tại `http://localhost:3002` (hoặc `cd integration-api && npm run mock-finance` nếu dùng mock finance)
3. **Integration API**: `cd integration-api && npm start` → chạy tại `http://localhost:3000`
4. **Portal**: `cd portal && npm run dev` → mở trình duyệt `http://localhost:5173`

> **Lưu ý dự phòng**: Trên thanh tiêu đề của Portal có nút chuyển sang chế độ **Dữ liệu mẫu (Mock)** và bộ chọn kịch bản (`Bình thường`, `Tắt Finance API`, `Tắt Academic API`) để demo trong trường hợp máy trình chiếu gặp sự cố MySQL.

---

## 2. Kịch bản Demo từng bước trên giao diện

| Bước | Tình huống kiểm thử | Thao tác trên Portal | Kết quả mong đợi trên giao diện | Mã HTTP / Dữ liệu kỹ thuật |
|---|---|---|---|---|
| **1** | Kiểm tra trạng thái hệ thống | Quan sát thanh trạng thái ở đầu trang hoặc nhấn **Kiểm tra /health** | Cả 3 service `Integration (:3000)`, `Academic (:3001)`, `Finance (:3002)` hiển thị đèn xanh `UP` | `GET /health` → `200` |
| **2** | Validation rỗng (Frontend) | Để trống ô tìm kiếm và nhấn **Tra cứu** | Hiển thị thông báo lỗi nhập liệu màu đỏ ngay dưới ô nhập, không gửi request lên API | Không gọi API |
| **3** | Validation sai định dạng (Frontend) | Nhập `ABC` (hoặc bấm chip `ABC`) | Hiển thị lỗi `"Mã sinh viên ABC không đúng định dạng. Định dạng hợp lệ: SV + 3 chữ số..."` | Không gọi API |
| **4** | Tra cứu thành công đầy đủ (`SV001`) | Nhập `sv001` (chữ thường để test tự chuẩn hóa) hoặc bấm chip `SV001` | Hiển thị hồ sơ **Nguyễn Văn An** (`K65-CNTT`, `ACTIVE`) + 2 khoản thu (1 `UNPAID` 12.500.000 ₫, 1 `PAID` 800.000 ₫) + `totalDue = 12.500.000 ₫` | `200 OK`, `partial: false` |
| **5** | Tra cứu sinh viên đã đóng đủ / quá hạn | Bấm chip `SV002` và `SV005` | `SV002`: `totalDue = 0 ₫`, nhãn `Không còn công nợ`. `SV005`: hiển thị nhãn `Quá hạn` (`OVERDUE`) | `200 OK`, `partial: false` |
| **6** | Sinh viên chưa có học phí (`SV010`) | Bấm chip `SV010` (Đỗ Thùy Linh) | Hiển thị đầy đủ hồ sơ sinh viên; phần học phí báo `"Chưa có khoản học phí"`, `totalDue = 0 ₫` | `200 OK`, `fees: []`, `partial: false` |
| **7** | Mã sinh viên không tồn tại (`SV999`) | Bấm chip `SV999` | Hiển thị banner lỗi `Không tìm thấy sinh viên (HTTP 404)` | `404 STUDENT_NOT_FOUND` |
| **8** | **Tắt Finance API** – Kết quả một phần | Dừng terminal `finance-api` (Ctrl+C), bấm **Kiểm tra /health** (thấy `Finance: DOWN`), rồi tra cứu `SV001` | Vẫn hiển thị hồ sơ **Nguyễn Văn An**; phần học phí hiện cảnh báo màu vàng `"Không lấy được học phí — Đang hiển thị kết quả một phần"` kèm mã `FINANCE_UNAVAILABLE` | `200 OK`, `partial: true`, `warnings: ["FINANCE_UNAVAILABLE"]` |
| **9** | **Tắt Academic API** – Lỗi nguồn chính | Bật lại `finance-api`, dừng `academic-api`, rồi tra cứu `SV001` | Hiển thị banner lỗi đỏ `Dịch vụ Đào tạo không phản hồi (HTTP 502)` | `502 ACADEMIC_UNAVAILABLE` |
| **10** | Soi JSON / Độ trễ khi vấn đáp | Bấm **Xem JSON ▼** ở khung **Chi tiết kỹ thuật REST API** cuối trang | Hiện endpoint đã gọi, HTTP status, thời gian phản hồi (ms) và toàn bộ JSON trả về từ Integration API | Minh chứng trực quan cho giảng viên |

---

## 3. Gợi ý trả lời câu hỏi vấn đáp (Mục 8)

1. **Vì sao tách thành 2 cơ sở dữ liệu (`academic_db` và `finance_db`)?**
   - Mô phỏng thực tế doanh nghiệp/trường học: mỗi phòng ban (Đào tạo, Tài chính) quản lý dữ liệu nghiệp vụ riêng, đảm bảo tính độc lập, bảo mật dữ liệu và dễ bảo trì/mở rộng từng dịch vụ mà không ảnh hưởng lẫn nhau.
2. **Vì sao nhóm chọn có tầng Integration API (Cách 2) thay vì để Portal gọi trực tiếp 2 API (Cách 1)?**
   - Portal chỉ cần biết một đầu mối duy nhất (`localhost:3000`), không lộ cấu trúc các service nội bộ.
   - Tầng Integration API chịu trách nhiệm gọi song song, kiểm soát timeout tập trung, chuẩn hóa cấu trúc JSON và xử lý suy giảm mềm (`partial: true`) khi một service phụ gặp sự cố.
3. **Điều gì xảy ra khi Finance API ngừng hoạt động?**
   - Integration API sử dụng `Promise.allSettled` và `timeout = 3000ms`. Khi Finance API lỗi hoặc timeout, Integration API không trả lỗi toàn bộ mà vẫn trả HTTP `200` gồm dữ liệu từ Academic API kèm `fees: null`, `partial: true`, `warnings: ["FINANCE_UNAVAILABLE"]` (hoặc `FINANCE_TIMEOUT`). Portal dựa vào cờ `partial` để hiển thị hồ sơ sinh viên và cảnh báo rõ cho người dùng.
4. **Khác biệt giữa tích hợp qua API và truy cập trực tiếp CSDL?**
   - Truy cập trực tiếp CSDL tạo phụ thuộc chặt vào cấu trúc bảng/cột và lộ thông tin kết nối DB; còn tích hợp qua API chỉ phụ thuộc vào API Contract (JSON + HTTP status), tách biệt lưu trữ và cho phép mỗi dịch vụ tự kiểm soát nghiệp vụ, bảo mật và timeout.

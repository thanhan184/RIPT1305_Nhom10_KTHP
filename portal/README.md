# Portal (React) – Chủ đề 04

Giao diện Web Portal xây dựng bằng React + Vite (cổng mặc định `5173`), giao tiếp với **Integration API** (cổng `3000`) để tra cứu đồng thời thông tin sinh viên (từ Academic API) và thông tin học phí (từ Finance API).

## Chức năng chính
- **Kiểm tra đầu vào phía Frontend**:
  - Không cho phép gửi khi ô nhập rỗng hoặc chỉ chứa khoảng trắng.
  - Chuẩn hóa chữ hoa và kiểm tra định dạng `^SV\d{3}$` (ví dụ `SV001`).
- **Hiển thị dữ liệu tổng hợp**:
  - Thông tin sinh viên (Mã SV, Họ tên, Lớp, Ngành, Email, Trạng thái).
  - Tổng hợp học phí (Số khoản, Đã thanh toán, `totalDue` còn phải đóng, bảng chi tiết từng khoản).
- **Xử lý trạng thái & lỗi rõ ràng**:
  - `200` đầy đủ (`partial: false`) và ca chưa có học phí (`fees: []`, `totalDue: 0`).
  - `200` kết quả một phần (`partial: true`, cảnh báo `FINANCE_UNAVAILABLE` / `FINANCE_TIMEOUT`).
  - `400` (`INVALID_STUDENT_ID`), `404` (`STUDENT_NOT_FOUND`), `502` (`ACADEMIC_UNAVAILABLE`), `504` (`ACADEMIC_TIMEOUT`), và lỗi mất kết nối tới Integration API.
- **Công cụ hỗ trợ demo**:
  - Thanh trạng thái `/health` của Integration / Academic / Finance API.
  - Các nút mẫu thử nhanh (`SV001`, `SV002`, `SV005`, `SV010`, `SV999`, `ABC`).
  - Chế độ **Dữ liệu mẫu (Mock)** giúp trình diễn độc lập khi chưa chạy backend.
  - Khung **Chi tiết kỹ thuật REST API** xem URL, HTTP status, độ trễ (ms) và JSON phản hồi.

## Cài đặt & chạy
```bash
cp .env.example .env
npm install
npm run dev
```
Truy cập: `http://localhost:5173`

# Phần Báo Cáo & Phân Tích – Bùi Thị Vân Anh

> Tài liệu này tổng hợp đầy đủ phần việc phân tích yêu cầu, kiến thức nền tảng, thiết kế kiến trúc và nội dung báo cáo do **Bùi Thị Vân Anh** phụ trách (Mục 3.3 và Mục 4 trong bản phân công Chủ đề 04 – Nhóm 10).

---

## 1. Mô tả bài toán và bối cảnh tích hợp

Trong môi trường đại học, dữ liệu của một sinh viên thường nằm phân tán ở nhiều hệ thống nghiệp vụ độc lập:
- **Hệ thống Đào tạo (Academic)**: quản lý hồ sơ sinh viên (mã sinh viên, họ tên, email, lớp, ngành học, trạng thái học tập) lưu tại cơ sở dữ liệu `academic_db`.
- **Hệ thống Tài chính (Finance)**: quản lý các khoản thu, học phí theo từng học kỳ, hạn đóng và trạng thái thanh toán (`UNPAID`, `PAID`, `OVERDUE`) lưu tại cơ sở dữ liệu `finance_db`.

Nếu không tích hợp, cán bộ hoặc sinh viên phải tra cứu rời rạc trên hai hệ thống khác nhau. Bài toán đặt ra là xây dựng **Cổng thông tin Portal** cho phép nhập **mã sinh viên** một lần để xem đồng thời thông tin học vụ và tình trạng học phí tổng hợp, nhưng vẫn đảm bảo **hai hệ thống nguồn giữ nguyên tính độc lập về dữ liệu và không truy cập trực tiếp vào cơ sở dữ liệu của nhau**.

Nhóm 10 lựa chọn mô hình tích hợp qua tầng trung gian (**Cách 2 – Integration API**):
- **Portal (React, cổng 5173)**: giao diện người dùng chỉ gọi một điểm cuối duy nhất tới Integration API.
- **Integration API (Node.js + Express, cổng 3000)**: tiếp nhận yêu cầu từ Portal, gọi song song **Academic API (cổng 3001)** và **Finance API (cổng 3002)** qua HTTP/REST, tổng hợp JSON trả về và xử lý timeout/lỗi một phần.
- **Khóa liên kết logic**: `student_id` (`^SV\d{3}$`, ví dụ `SV001`) được dùng làm khóa đối chiếu giữa hai hệ thống, **không tạo khóa ngoại vật lý xuyên database**.

---

## 2. Kiến thức nền tảng cần vận dụng

### 2.1. REST API và JSON
- **REST (Representational State Transfer)** là phong cách kiến trúc cho các dịch vụ web sử dụng giao thức HTTP làm nền tảng truyền tải, xem dữ liệu như các tài nguyên (resource) được định danh qua URI.
- **JSON (JavaScript Object Notation)** là định dạng trao đổi dữ liệu văn bản nhẹ, cấu trúc cặp `key: value`, dễ đọc với cả người và máy, được sử dụng làm chuẩn dữ liệu cho toàn bộ Request/Response giữa Portal, Integration API, Academic API và Finance API.

### 2.2. HTTP Methods, Endpoint và Request/Response
- **HTTP Method (`GET`)**: Dùng để truy vấn, đọc dữ liệu mà không làm thay đổi trạng thái tài nguyên trên máy chủ (an toàn và lũy đẳng – idempotent). Toàn bộ nghiệp vụ tra cứu trong bài toán sử dụng phương thức `GET`.
- **Endpoint**: Đường dẫn URL đại diện cho tài nguyên dịch vụ cung cấp:
  - Academic API: `GET /api/students/:id`
  - Finance API: `GET /api/fees/:studentId`
  - Integration API: `GET /api/portal/students/:id`
  - Kiểm tra sức khỏe dịch vụ: `GET /health`
- **Request / Response**:
  - **Request** gồm phương thức HTTP, đường dẫn, tham số (`:id` hoặc `:studentId`), header (`Accept: application/json`).
  - **Response** gồm mã trạng thái HTTP (Status Code), header và body JSON theo đúng hợp đồng API (`docs/api-contract.md`).

### 2.3. Mã trạng thái HTTP (HTTP Status Codes)
| Mã | Tên chuẩn | Ý nghĩa trong hệ thống Chủ đề 04 |
|---|---|---|
| `200` | OK | Trả về thành công dữ liệu đầy đủ (`partial: false`) hoặc dữ liệu một phần khi Finance API lỗi (`partial: true`) |
| `400` | Bad Request | Đầu vào sai định dạng `^SV\d{3}$` (`INVALID_STUDENT_ID`) |
| `404` | Not Found | Không tìm thấy sinh viên trong `academic_db` (`STUDENT_NOT_FOUND`) hoặc sai route |
| `500` | Internal Server Error | Lỗi nội bộ dịch vụ (ví dụ lỗi truy vấn MySQL) (`INTERNAL_ERROR`) |
| `502` | Bad Gateway | Integration API không kết nối được dịch vụ lõi phía sau như Academic API (`ACADEMIC_UNAVAILABLE`) |
| `504` | Gateway Timeout | Dịch vụ phía sau phản hồi vượt ngưỡng timeout cấu hình (`ACADEMIC_TIMEOUT`) |

### 2.4. Phân biệt Tích hợp qua API, Truy cập trực tiếp CSDL và Tích hợp hiển thị tại Portal

| Tiêu chí | Truy cập trực tiếp CSDL (Direct DB Access) | Tích hợp qua API (API Integration – Integration API) | Tích hợp hiển thị tại Portal (UI / Presentation Integration) |
|---|---|---|---|
| **Cơ chế hoạt động** | Ứng dụng/service mở kết nối trực tiếp vào CSDL của hệ thống khác (ví dụ `JOIN` bảng giữa `academic_db` và `finance_db`). | Các dịch vụ chỉ giao tiếp thông qua giao diện lập trình REST API chuẩn hóa; tầng Integration API gọi API của Academic và Finance rồi tổng hợp dữ liệu. | Giao diện Frontend (React Portal) hiển thị dữ liệu đã tổng hợp (hoặc tự ghép các khối giao diện/widget) lên cùng một màn hình cho người dùng cuối. |
| **Mức độ phụ thuộc (Coupling)** | Rất chặt (Tight coupling): đổi tên cột, cấu trúc bảng ở DB nguồn là hệ thống gọi bị lỗi ngay. | Lỏng lẻo (Loose coupling): các hệ thống có thể đổi cấu trúc DB nội bộ miễn giữ nguyên API Contract. | Tách biệt hoàn toàn giao diện với hạ tầng dữ liệu; Portal chỉ phụ thuộc vào hợp đồng của Integration API. |
| **Bảo mật & Quyền hạn** | Rủi ro cao: phải chia sẻ tài khoản DB, khó kiểm soát nghiệp vụ và log truy cập từng đối tượng. | An toàn cao: mỗi DB chỉ mở cho service chủ quản; API kiểm soát đầu vào, che giấu schema nội bộ. | Chạy trên trình duyệt người dùng nên chỉ nên gọi tới lớp API trung gian/gateway thay vì giữ thông tin kết nối nội bộ. |
| **Khả năng chịu lỗi (Fault Tolerance)** | Nếu một DB chậm/sập, câu truy vấn liên kết dễ treo toàn bộ. | Dễ cài đặt timeout độc lập, trả kết quả một phần (`partial: true`) khi Finance API ngừng. | Chuyển hóa trạng thái API (`200`, `partial`, `404`, `502`, `504`) thành thông báo trực quan cho người dùng. |
| **Áp dụng trong Chủ đề 04** | **Không sử dụng** (vi phạm nguyên tắc tách biệt 2 DB). | **Sử dụng làm trục tích hợp chính** (`integration-api` gọi `academic-api` và `finance-api`). | **Sử dụng ở tầng trình bày** (`portal` React hiển thị kết hợp hồ sơ sinh viên & học phí). |

---

## 3. Phân tích yêu cầu hệ thống

### 3.1. Yêu cầu chức năng (Functional Requirements)
- **FR1 – Nhập và kiểm tra đầu vào tại Portal**: Cho phép người dùng nhập mã sinh viên; chuẩn hóa chữ hoa và khoảng trắng; từ chối gửi yêu cầu khi rỗng hoặc không khớp `^SV\d{3}$` kèm thông báo lỗi ngay trên giao diện.
- **FR2 – Tra cứu thông tin học vụ**: Academic API truy vấn `academic_db` theo `student_id` và trả JSON hồ sơ sinh viên (`studentId`, `fullName`, `email`, `className`, `major`, `status`), hoặc `404` nếu không tồn tại.
- **FR3 – Tra cứu thông tin học phí**: Finance API truy vấn `finance_db` theo `student_id`, trả danh sách các khoản học phí và `totalDue` (tổng các khoản chưa `PAID`); nếu sinh viên chưa có bản ghi vẫn trả `200` với `fees: []`, `totalDue: 0`.
- **FR4 – Điều phối và tổng hợp dữ liệu (Integration API)**: Khi nhận `GET /api/portal/students/:id`, Integration API gọi song song Academic API và Finance API (`Promise.allSettled`), ghép kết quả thành cấu trúc thống nhất cho Portal.
- **FR5 – Hiển thị tổng hợp trên Portal**: Hiển thị rõ ràng thông tin cá nhân sinh viên, các chỉ số tổng hợp (`số khoản`, `đã thanh toán`, `totalDue`) và bảng chi tiết các khoản thu theo trạng thái (`PAID`, `UNPAID`, `OVERDUE`).
- **FR6 – Xử lý lỗi và kết quả một phần**:
  - Khi sinh viên chưa có học phí (`fees: []`): hiển thị thông báo "Chưa có khoản học phí".
  - Khi Finance API tắt hoặc quá thời gian: vẫn hiển thị thông tin sinh viên kèm cảnh báo "Không lấy được học phí" (`partial: true`).
  - Khi không tìm thấy sinh viên (`404`) hoặc Academic API lỗi/timeout (`502`/`504`): hiển thị thông báo lỗi rõ ràng, phân biệt được nguyên nhân.
- **FR7 – Kiểm tra sức khỏe dịch vụ (`/health`)**: Mỗi service cung cấp endpoint `/health`; Portal cho phép theo dõi trạng thái `UP`/`DOWN` của Integration, Academic và Finance API.

### 3.2. Yêu cầu phi chức năng (Non-Functional Requirements)
- **NFR1 – Độc lập dữ liệu (Data Isolation)**: Tuyệt đối không truy cập chéo CSDL; không dùng khóa ngoại vật lý giữa `academic_db` và `finance_db`.
- **NFR2 – Hiệu năng và Timeout**: Integration API gọi song song hai dịch vụ để giảm tổng độ trễ; mỗi request giữa các service có timeout giới hạn (mặc định `3000ms`), phía Frontend có timeout (`5000ms`) tránh treo giao diện.
- **NFR3 – Tính sẵn sàng một phần (Graceful Degradation)**: Lỗi ở dịch vụ phụ (Finance API) không làm sập toàn bộ tính năng tra cứu hồ sơ sinh viên.
- **NFR4 – Bảo mật cơ bản**: Sử dụng Prepared Statements (`?`) trong truy vấn MySQL để phòng chống SQL Injection; tách cấu hình nhạy cảm vào `.env` (không commit lên Git), cung cấp `.env.example`.
- **NFR5 – Khả năng quan sát & kiểm thử (Observability)**: Các API ghi log request/status/thời gian xử lý; Portal cung cấp khung xem chi tiết JSON/Endpoint/độ trễ phục vụ kiểm thử và thuyết trình.
- **NFR6 – Tính khả chuyển (Portability)**: Dự án có hướng dẫn cài đặt, script SQL khởi tạo tối thiểu 10 sinh viên (thực tế 12 sinh viên `SV001`–`SV012`), chạy được đồng bộ trên máy thành viên nhóm.

---

## 4. Thiết kế kiến trúc hệ thống

### 4.1. Kiến trúc tổng thể (Cách 2 – Integration API)
Hệ thống gồm 4 thành phần chạy trên các cổng độc lập:
1. **Portal (React + Vite – `localhost:5173`)**: Tầng trình bày, kiểm tra đầu vào, gọi `GET /api/portal/students/:id` và `GET /health` tới Integration API.
2. **Integration API (Express – `localhost:3000`)**: Tầng điều phối, kiểm tra hợp lệ `^SV\d{3}$`, gọi song song Academic API và Finance API với `timeout = 3000ms`, xử lý tổng hợp và suy giảm mềm (`partial: true`).
3. **Academic API (Express – `localhost:3001`)**: Quản lý dữ liệu học vụ, chỉ kết nối `academic_db` (MySQL).
4. **Finance API (Express – `localhost:3002`)**: Quản lý dữ liệu học phí, chỉ kết nối `finance_db` (MySQL).

Chi tiết sơ đồ kiến trúc và sơ đồ tuần tự (Sequence Diagram) xem tại [docs/diagrams.md](./diagrams.md) và thư mục [docs/diagrams/](./diagrams/).

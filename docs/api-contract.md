# API Contract – Chủ đề 04

Quy ước chung
- Mã sinh viên: `^SV\d{3}$` (ví dụ SV001). API tự chuyển thành chữ hoa.
- Lỗi luôn có dạng: `{ "error": "MÃ_LỖI", "message": "Mô tả tiếng Việt" }`
- Mỗi service có `GET /health`.

| Service | Cổng |
|---|---|
| Integration API | 3000 |
| Academic API | 3001 |
| Finance API | 3002 |
| Portal (React) | 5173 |

## 1. Academic API – `GET /api/students/:id`
200
```json
{ "studentId": "SV001", "fullName": "Nguyễn Văn An", "email": "an.nv@example.edu.vn",
  "className": "K65-CNTT", "major": "Công nghệ thông tin", "status": "ACTIVE" }
```
400 `INVALID_STUDENT_ID` | 404 `STUDENT_NOT_FOUND` | 500 `INTERNAL_ERROR`

## 2. Finance API – `GET /api/fees/:studentId` (Hưng thực hiện)
200 (sinh viên chưa có học phí: `fees` là mảng rỗng, `totalDue` = 0, vẫn trả 200)
```json
{ "studentId": "SV001",
  "fees": [ { "feeId": 1, "semester": "2025-2026/1", "description": "Học phí kỳ 1",
              "amount": 12500000, "dueDate": "2026-01-15", "status": "UNPAID" } ],
  "totalDue": 12500000 }
```
`status`: UNPAID | PAID | OVERDUE. `totalDue` = tổng `amount` của các khoản chưa PAID.
400 `INVALID_STUDENT_ID` | 500 `INTERNAL_ERROR`

## 3. Integration API – `GET /api/portal/students/:id` (Portal gọi)
200 đầy đủ
```json
{ "student": { "studentId": "SV001", "fullName": "...", "email": "...", "className": "...", "major": "...", "status": "ACTIVE" },
  "fees": [ { "feeId": 1, "semester": "...", "description": "...", "amount": 12500000, "dueDate": "2026-01-15", "status": "UNPAID" } ],
  "totalDue": 12500000, "partial": false, "warnings": [] }
```
200 một phần (Finance lỗi/timeout)
```json
{ "student": { "...": "..." }, "fees": null, "totalDue": null,
  "partial": true, "warnings": ["FINANCE_UNAVAILABLE"] }
```
`warnings`: `FINANCE_UNAVAILABLE` | `FINANCE_TIMEOUT`

| Mã | error | Khi nào |
|---|---|---|
| 400 | INVALID_STUDENT_ID | Sai định dạng mã |
| 404 | STUDENT_NOT_FOUND | Không có sinh viên |
| 502 | ACADEMIC_UNAVAILABLE | Không kết nối được Academic API |
| 504 | ACADEMIC_TIMEOUT | Academic API quá thời gian |

Portal xử lý: `partial=true` → hiển thị thông tin sinh viên kèm cảnh báo "Không lấy được học phí". `fees` rỗng → "Chưa có khoản học phí".

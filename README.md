# Academic Portal Integration – Chủ đề 04

Tích hợp ứng dụng qua REST API và Portal: Portal (React) → Integration API → Academic API + Finance API (mỗi API một MySQL database riêng).

## Yêu cầu
Node.js 20 LTS, MySQL 8, Postman.

## 1. Tạo cơ sở dữ liệu
```bash
mysql -u root -p < database/academic_db.sql
mysql -u root -p < database/finance_db.sql
```
Dữ liệu seed: 12 sinh viên (SV001–SV012). SV010, SV011 chưa có học phí. SV999 không tồn tại.

## 2. Cấu hình và chạy từng service
Mỗi service: sao chép `.env.example` thành `.env`, chỉnh thông tin, rồi `npm install` và `npm start`.

| Thứ tự | Thư mục | Cổng |
|---|---|---|
| 1 | academic-api | 3001 |
| 2 | finance-api | 3002 |
| 3 | integration-api | 3000 |
| 4 | portal | 5173 |

Test Integration API khi Finance thật chưa xong: `cd integration-api && npm run mock-finance`.

## 3. Kiểm tra nhanh
```bash
curl http://localhost:3001/api/students/SV001
curl http://localhost:3000/api/portal/students/SV001
curl http://localhost:3000/health
```
Các ca kiểm thử: SV001 (đầy đủ), SV010 (chưa có học phí), SV999 (404), ABC (400), tắt Finance API (kết quả một phần), tắt Academic API (502).

Chi tiết endpoint: `docs/api-contract.md`.

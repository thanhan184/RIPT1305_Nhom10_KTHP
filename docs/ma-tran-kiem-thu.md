# Ma trận kiểm thử – Chủ đề 04, Nhóm 10

> Người lập: Ngô Văn Hưng. Kiểm thử API bằng Postman ngày 02/12/2026 (Runner lúc 03:06, 62/62 điều kiện đạt); kiểm thử Portal trên trình duyệt ngày 04/12/2026.
> Bằng chứng nằm trong `docs/test-evidence/`, tên file = `TC-<cột Bằng chứng>.png`; "Runner" = `RUNNER_tong_hop.png`.

## 1. Tổng hợp

| Nhóm ca | Số ca | Điều kiện kiểm tra tự động | Đạt | Không đạt |
|---|---|---|---|---|
| Health check | 3 | 7 | 3 | 0 |
| Academic API | 4 | 10 | 4 | 0 |
| Finance API | 7 | 19 | 7 | 0 |
| Integration API – ca thông thường | 10 | 26 | 10 | 0 |
| Integration API – ca lỗi | 7 | 20 | 7 | 0 |
| Portal (giao diện) | 11 | Kiểm tra trực quan | 11 | 0 |
| Tổng | 42 | 82 | 42 | 0 |

## 2. API – ca thông thường (Postman, Collection Runner)

| Mã | Tình huống | Đầu vào / điều kiện | Kết quả mong đợi | Kết quả thực tế | Đạt | Bằng chứng |
|---|---|---|---|---|---|---|
| H01 | Health check | GET :3001/health | 200, status UP | 200, UP (19 ms) | Đạt | Runner |
| H02 | Health check | GET :3002/health | 200, status UP | 200, UP (21 ms) | Đạt | Runner |
| H03 | Health check | GET :3000/health | 200, Academic UP, Finance UP | 200, cả hai UP (53 ms) | Đạt | Runner |
| A01 | Thành công | Academic, SV001 | 200, đủ 6 trường | 200, đủ 6 trường (7 ms) | Đạt | Runner |
| A02 | Chuẩn hóa mã | Academic, sv001 | 200, studentId = SV001 | 200, SV001 (10 ms) | Đạt | Runner |
| A03 | Không tìm thấy | Academic, SV999 | 404 STUDENT_NOT_FOUND | 404 STUDENT_NOT_FOUND | Đạt | Runner |
| A04 | Đầu vào sai | Academic, ABC | 400 INVALID_STUDENT_ID | 400 INVALID_STUDENT_ID | Đạt | Runner |
| F01 | Thành công | Finance, SV001 | 200, 2 khoản, totalDue 12.500.000; amount là số; dueDate YYYY-MM-DD | 200, 160 ms, 6/6 điều kiện | Đạt | F01_body, F01_tests |
| F02 | Nhiều khoản | Finance, SV006 | 200, totalDue 13.300.000 | 200, totalDue 13.300.000 | Đạt | Runner |
| F03 | Khoản quá hạn | Finance, SV005 | 200, totalDue 11.800.000 (tính cả OVERDUE) | 200, totalDue 11.800.000 | Đạt | Runner |
| F04 | Đã đóng đủ | Finance, SV002 | 200, totalDue 0 | 200, totalDue 0 | Đạt | Runner |
| F05 | Chưa có học phí | Finance, SV010 | 200, fees [], totalDue 0 | 200, fees [], totalDue 0 | Đạt | Runner |
| F06 | Đầu vào sai | Finance, ABC | 400 INVALID_STUDENT_ID | 400 INVALID_STUDENT_ID | Đạt | Runner |
| F07 | SQL injection | Finance, SV001' OR '1'='1 | 400, không trả dữ liệu | 400 INVALID_STUDENT_ID | Đạt | Runner |
| I01 | Thành công | Integration, SV001 | 200, partial false, totalDue 12.500.000, warnings [] | 200, 272 ms, 6/6 điều kiện | Đạt | I01_body, I01_tests |
| I02 | Chưa có học phí | Integration, SV010 | 200, fees [], totalDue 0, partial false | 200, 145 ms, 3/3 điều kiện | Đạt | I02 |
| I03 | SV bị đình chỉ | Integration, SV009 | 200, status SUSPENDED, totalDue 12.500.000 | 200, SUSPENDED, totalDue 12.500.000 | Đạt | Runner |
| I04 | Chuẩn hóa mã | Integration, sv001 | 200, studentId = SV001 | 200, SV001 | Đạt | Runner |
| I05 | Không tìm thấy | Integration, SV999 | 404 STUDENT_NOT_FOUND | 404, 170 ms, 2/2 điều kiện | Đạt | I05 |
| I06 | Đầu vào sai | Integration, ABC | 400 INVALID_STUDENT_ID | 400, 31 ms, 2/2 điều kiện | Đạt | I06 |
| I07 | Mã quá dài | Integration, SV1234 | 400 INVALID_STUDENT_ID | 400 INVALID_STUDENT_ID | Đạt | Runner |
| I08 | Chỉ có khoảng trắng | Integration, "%20" | 400 INVALID_STUDENT_ID | 400 INVALID_STUDENT_ID | Đạt | Runner |
| I09 | SQL injection | Integration, SV001' OR '1'='1 | 400, không trả dữ liệu | 400 INVALID_STUDENT_ID | Đạt | Runner |
| I10 | Sai endpoint | GET /api/portal/abc | 404 ROUTE_NOT_FOUND | 404 ROUTE_NOT_FOUND | Đạt | Runner |

## 3. API – ca lỗi (Postman, chạy thủ công sau khi tạo sự cố)

| Mã | Tình huống | Đầu vào / điều kiện | Kết quả mong đợi | Kết quả thực tế | Đạt | Bằng chứng |
|---|---|---|---|---|---|---|
| E01 | Finance ngừng | Dừng Finance API; gọi SV001 | 200, partial true, fees null, FINANCE_UNAVAILABLE | 200, 285 ms, 5/5; log: Finance ECONNREFUSED (9 ms) | Đạt | E01_postman, E01_log |
| E02 | Finance chậm | Finance trễ 5 s; gọi SV001 | 200 sau khoảng 3 s, FINANCE_TIMEOUT | 200 sau 3,10 s, 4/4; log: ECONNABORTED (3023 ms) | Đạt | E02_postman, E02_log, E02_finance_log |
| E03 | Finance mất CSDL | DB_NAME sai; gọi SV001 | 200, partial true, FINANCE_UNAVAILABLE | 200, 264 ms, 3/3; Finance trả 500 (Unknown database) | Đạt | E03_postman, E03_log, E03_finance_log |
| E04 | Academic ngừng | Dừng Academic API; gọi SV001 | 502 ACADEMIC_UNAVAILABLE | 502, 192 ms, 2/2; log: Academic ECONNREFUSED (27 ms) | Đạt | E04_postman, E04_log |
| E05 | Academic quá thời gian | Timeout Integration = 1 ms (mô phỏng); gọi SV001 | 504 ACADEMIC_TIMEOUT | 504, 129 ms, 2/2; log: Academic ECONNABORTED | Đạt | E05_postman, E05_log |
| E06 | Cả hai ngừng | Dừng Academic và Finance; gọi SV001 | 502 ACADEMIC_UNAVAILABLE | 502, 37 ms, 2/2; /health: cả hai DOWN | Đạt | E06_postman, E06_log, E06_health |
| E07 | Health khi Finance ngừng | Dừng Finance; GET :3000/health | 200, academicApi UP, financeApi DOWN | 200, academicApi UP, financeApi DOWN, 2/2 | Đạt | E07_postman |

## 4. Portal (trình duyệt, chế độ Integration API)

| Mã | Tình huống | Đầu vào / điều kiện | Kết quả mong đợi | Kết quả thực tế | Đạt | Bằng chứng |
|---|---|---|---|---|---|---|
| P01 | Trạng thái hệ thống | Mở Portal, chế độ Integration API | Thanh trạng thái: 3 dịch vụ UP | 3 dịch vụ UP | Đạt | P01 |
| P02 | Để trống | Bấm Tra cứu khi ô nhập trống | Báo lỗi nhập liệu, không gửi request | Hiện "Vui lòng nhập mã sinh viên"; Network: 0 request | Đạt | P02 |
| P03 | Sai định dạng | Nhập ABC | Báo lỗi định dạng, không gửi request | Hiện lỗi định dạng; Network: 0 request | Đạt | P03 |
| P04 | Thành công | Nhập sv001 (chữ thường) | Hồ sơ SV001, 2 khoản, tổng còn phải đóng 12.500.000 ₫ | Đúng như mô tả; HTTP 200, 179 ms; Network: 1 request | Đạt | P04_giao_dien, P04_json |
| P05 | Khoản quá hạn | Chọn SV005 | Nhãn "Quá hạn", tổng 11.800.000 ₫ | Đúng như mô tả; HTTP 200, 92 ms | Đạt | P05_giao_dien, P05_json |
| P06 | Chưa có học phí | Chọn SV010 | "Chưa có khoản học phí", tổng 0 ₫ | Đúng như mô tả; HTTP 200 | Đạt | P06_giao_dien, P06_json |
| P07 | Không tìm thấy | Chọn SV999 | Banner "Không tìm thấy sinh viên (HTTP 404)" | Banner 404, mã STUDENT_NOT_FOUND; 121 ms | Đạt | P07 |
| P08 | Finance chậm | Finance trễ 5 s; tra SV001 | Hồ sơ + cảnh báo FINANCE_TIMEOUT | Đúng như mô tả; HTTP 200, 3071 ms | Đạt | P08_giao_dien, P08_json |
| P09 | Finance ngừng | Dừng Finance; tra SV001 | Hồ sơ + cảnh báo FINANCE_UNAVAILABLE; Finance DOWN | Đúng như mô tả; HTTP 200, 79 ms | Đạt | P09_health, P09_giao_dien, P09_json |
| P10 | Academic ngừng | Dừng Academic; tra SV001 | Banner "Dịch vụ Đào tạo không phản hồi (HTTP 502)" | Banner 502 ACADEMIC_UNAVAILABLE; 25 ms | Đạt | P10 |
| P11 | Integration ngừng | Dừng Integration; tra SV001 | Banner "Không kết nối được Integration API" | INTEGRATION_UNREACHABLE; Academic, Finance: UNKNOWN | Đạt | P11 |


## 5. Lỗi phát hiện trong quá trình kiểm thử

| Mã | Thành phần | Mô tả | Mức độ | Xử lý |
|---|---|---|---|---|
| BUG-01 | Finance API | Không ghi log khi phía gọi ngắt kết nối giữa chừng (phát hiện ở TC-E02): đoạn log dùng sự kiện "finish", chỉ xảy ra khi gửi được phản hồi. | Thấp | Đã sửa: đổi sang sự kiện "close". Chạy lại TC-E02, log ghi "KHÔNG GỬI ĐƯỢC (3004ms)". |

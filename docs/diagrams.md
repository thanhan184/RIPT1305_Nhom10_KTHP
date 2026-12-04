# Sơ đồ Kiến trúc & Sơ đồ Luồng yêu cầu – Chủ đề 04

> Người thực hiện: **Bùi Thị Vân Anh** (tương thích 100% với cấu trúc code và `docs/api-contract.md`).
> Các file ảnh vector để chèn vào báo cáo Word/Slide:
> - [architecture-diagram.svg](./diagrams/architecture-diagram.svg)
> - [sequence-diagram.svg](./diagrams/sequence-diagram.svg)

---

## 1. Sơ đồ Kiến trúc hệ thống (Cách 2 – Có tầng Integration API)

```mermaid
flowchart LR
    User(["Người dùng / Sinh viên"]) -->|Nhập Mã SV trên trình duyệt| Portal["Portal (React + Vite)\nPort: 5173\n- Validate ^SV\\d{3}$\n- Hiển thị tổng hợp & cảnh báo"]

    Portal -->|GET /api/portal/students/:id\nGET /health| Integration["Integration API (Express)\nPort: 3000\n- Gọi song song 2 API\n- Timeout 3000ms\n- Trả partial=true nếu Finance lỗi"]

    Integration -->|GET /api/students/:id| Academic["Academic API (Express)\nPort: 3001"]
    Integration -->|GET /api/fees/:studentId| Finance["Finance API (Express)\nPort: 3002"]

    Academic -->|mysql2 pool| AcademicDB[("academic_db\n(MySQL)\nBảng: students")]
    Finance -->|mysql2 pool| FinanceDB[("finance_db\n(MySQL)\nBảng: fees")]

    AcademicDB -.->|"Liên kết logic qua student_id\n(KHÔNG khóa ngoại vật lý)"| FinanceDB
```

---

## 2. Sơ đồ Luồng yêu cầu (Sequence Diagram)

### 2.1. Kịch bản chính, Ca 404, Ca kết quả một phần (Finance lỗi) và Ca Academic lỗi

```mermaid
sequenceDiagram
    autonumber
    actor U as Người dùng
    participant P as Portal (React :5173)
    participant I as Integration API (:3000)
    participant A as Academic API (:3001)
    participant F as Finance API (:3002)

    U->>P: Nhập mã sinh viên (vd: SV001) & nhấn Tra cứu
    P->>P: Kiểm tra rỗng & định dạng ^SV\d{3}$

    alt Sai định dạng hoặc rỗng (vd: "ABC", "")
        P-->>U: Hiển thị lỗi nhập liệu ngay trên UI (không gọi API)
    else Đầu vào hợp lệ
        P->>I: GET /api/portal/students/:id
        par Gọi song song với timeout 3000ms
            I->>A: GET /api/students/:id
        and
            I->>F: GET /api/fees/:studentId
        end

        alt Academic API trả 404 (vd: SV999)
            A-->>I: 404 STUDENT_NOT_FOUND
            I-->>P: 404 STUDENT_NOT_FOUND
            P-->>U: Thông báo "Không tìm thấy sinh viên"
        else Academic API lỗi kết nối / Timeout
            A--xI: ECONNREFUSED / ETIMEDOUT
            I-->>P: 502 ACADEMIC_UNAVAILABLE / 504 ACADEMIC_TIMEOUT
            P-->>U: Thông báo lỗi dịch vụ Đào tạo
        else Academic API trả 200 (có thông tin SV)
            A-->>I: 200 { studentId, fullName, ... }
            alt Finance API trả 200 (đầy đủ hoặc fees=[])
                F-->>I: 200 { studentId, fees, totalDue }
                I-->>P: 200 { student, fees, totalDue, partial: false, warnings: [] }
                P-->>U: Hiển thị đủ Hồ sơ SV + Học phí (hoặc "Chưa có khoản học phí")
            else Finance API tắt hoặc quá thời gian (Timeout)
                F--xI: ECONNREFUSED / ETIMEDOUT
                I-->>P: 200 { student, fees: null, totalDue: null, partial: true, warnings: ["FINANCE_UNAVAILABLE" | "FINANCE_TIMEOUT"] }
                P-->>U: Hiển thị Hồ sơ SV + Cảnh báo "Không lấy được học phí"
            end
        end
    end
```

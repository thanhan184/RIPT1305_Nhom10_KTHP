-- Finance DB: quản lý học phí
-- student_id chỉ là khóa liên kết LOGIC với Academic DB, KHÔNG có khóa ngoại vật lý.
DROP DATABASE IF EXISTS finance_db;
CREATE DATABASE finance_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE finance_db;

CREATE TABLE fees (
  fee_id      INT AUTO_INCREMENT PRIMARY KEY,
  student_id  VARCHAR(10)   NOT NULL,
  semester    VARCHAR(20)   NOT NULL,
  description VARCHAR(200)  NOT NULL,
  amount      DECIMAL(12,0) NOT NULL,
  due_date    DATE          NOT NULL,
  status      ENUM('UNPAID','PAID','OVERDUE') NOT NULL DEFAULT 'UNPAID',
  INDEX idx_fees_student (student_id)
) ENGINE=InnoDB;

INSERT INTO fees (student_id, semester, description, amount, due_date, status) VALUES
('SV001','2025-2026/1','Học phí kỳ 1',12500000,'2026-01-15','UNPAID'),
('SV001','2025-2026/1','Phí bảo hiểm y tế',800000,'2026-01-15','PAID'),
('SV002','2025-2026/1','Học phí kỳ 1',12500000,'2026-01-15','PAID'),
('SV003','2025-2026/1','Học phí kỳ 1',13200000,'2026-01-15','UNPAID'),
('SV004','2025-2026/1','Học phí kỳ 1',13200000,'2026-01-15','PAID'),
('SV005','2025-2026/1','Học phí kỳ 1',11800000,'2026-01-15','OVERDUE'),
('SV006','2025-2026/1','Học phí kỳ 1',11800000,'2026-01-15','UNPAID'),
('SV006','2025-2026/1','Phí thực hành',1500000,'2026-01-15','UNPAID'),
('SV007','2025-2026/1','Học phí kỳ 1',12500000,'2026-01-15','PAID'),
('SV008','2025-2026/1','Học phí kỳ 1',13200000,'2026-01-15','UNPAID'),
('SV009','2025-2026/1','Học phí kỳ 1',12500000,'2026-01-15','OVERDUE'),
('SV012','2025-2026/1','Phí cấp bằng',600000,'2026-01-15','UNPAID');
-- SV010, SV011: không có bản ghi nào (chưa có học phí)

-- Academic DB: quản lý sinh viên
DROP DATABASE IF EXISTS academic_db;
CREATE DATABASE academic_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE academic_db;

CREATE TABLE students (
  student_id VARCHAR(10)  NOT NULL PRIMARY KEY,
  full_name  VARCHAR(100) NOT NULL,
  email      VARCHAR(100) NOT NULL UNIQUE,
  class_name VARCHAR(30)  NOT NULL,
  major      VARCHAR(100) NOT NULL,
  status     ENUM('ACTIVE','SUSPENDED','GRADUATED') NOT NULL DEFAULT 'ACTIVE'
) ENGINE=InnoDB;

INSERT INTO students (student_id, full_name, email, class_name, major, status) VALUES
('SV001','Nguyễn Văn An','an.nv@example.edu.vn','K65-CNTT','Công nghệ thông tin','ACTIVE'),
('SV002','Trần Thị Bình','binh.tt@example.edu.vn','K65-CNTT','Công nghệ thông tin','ACTIVE'),
('SV003','Lê Hoàng Cường','cuong.lh@example.edu.vn','K65-KTPM','Kỹ thuật phần mềm','ACTIVE'),
('SV004','Phạm Thu Dung','dung.pt@example.edu.vn','K65-KTPM','Kỹ thuật phần mềm','ACTIVE'),
('SV005','Vũ Minh Đức','duc.vm@example.edu.vn','K64-HTTT','Hệ thống thông tin','ACTIVE'),
('SV006','Đặng Thị Hà','ha.dt@example.edu.vn','K64-HTTT','Hệ thống thông tin','ACTIVE'),
('SV007','Bùi Quang Huy','huy.bq@example.edu.vn','K64-CNTT','Công nghệ thông tin','ACTIVE'),
('SV008','Hoàng Thị Lan','lan.ht@example.edu.vn','K63-KTPM','Kỹ thuật phần mềm','ACTIVE'),
('SV009','Ngô Đình Nam','nam.nd@example.edu.vn','K63-CNTT','Công nghệ thông tin','SUSPENDED'),
('SV010','Đỗ Thùy Linh','linh.dt@example.edu.vn','K66-CNTT','Công nghệ thông tin','ACTIVE'),
('SV011','Lý Gia Bảo','bao.lg@example.edu.vn','K66-KTPM','Kỹ thuật phần mềm','ACTIVE'),
('SV012','Mai Phương Thảo','thao.mp@example.edu.vn','K62-HTTT','Hệ thống thông tin','GRADUATED');
-- SV010, SV011: có trong Academic nhưng CHƯA có học phí
-- SV999: không tồn tại (ca 404)

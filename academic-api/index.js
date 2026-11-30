require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const PORT = process.env.PORT || 3001;
const STUDENT_ID_REGEX = /^SV\d{3}$/;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'academic_db',
  waitForConnections: true,
  connectionLimit: 10,
});

const app = express();
app.use(cors());
app.use(express.json());

// Log mỗi request (dùng làm bằng chứng kiểm thử)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`[${new Date().toISOString()}] [academic-api] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
});

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ service: 'academic-api', status: 'UP' });
  } catch (err) {
    res.status(500).json({ service: 'academic-api', status: 'DOWN', message: 'Không kết nối được cơ sở dữ liệu' });
  }
});

app.get('/api/students/:id', async (req, res) => {
  const id = (req.params.id || '').trim().toUpperCase();

  if (!STUDENT_ID_REGEX.test(id)) {
    return res.status(400).json({
      error: 'INVALID_STUDENT_ID',
      message: 'Mã sinh viên không hợp lệ. Định dạng đúng: SV + 3 chữ số (ví dụ SV001)',
    });
  }

  try {
    // Prepared statement (?) để tránh SQL injection
    const [rows] = await pool.execute(
      'SELECT student_id, full_name, email, class_name, major, status FROM students WHERE student_id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'STUDENT_NOT_FOUND', message: `Không tìm thấy sinh viên ${id}` });
    }

    const s = rows[0];
    res.json({
      studentId: s.student_id,
      fullName: s.full_name,
      email: s.email,
      className: s.class_name,
      major: s.major,
      status: s.status,
    });
  } catch (err) {
    console.error('[academic-api] DB error:', err.message);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Lỗi hệ thống khi truy vấn dữ liệu' });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'ROUTE_NOT_FOUND', message: `Không có endpoint ${req.method} ${req.originalUrl}` });
});

app.listen(PORT, () => console.log(`Academic API đang chạy tại http://localhost:${PORT}`));

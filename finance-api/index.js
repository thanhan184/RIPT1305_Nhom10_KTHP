require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const PORT = process.env.PORT || 3002;
const STUDENT_ID_REGEX = /^SV\d{3}$/;
// Chỉ dùng cho kiểm thử ca FINANCE_TIMEOUT (xem .env.example)
const SIMULATE_DELAY_MS = Number(process.env.SIMULATE_DELAY_MS) || 0;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'finance_db',
  waitForConnections: true,
  connectionLimit: 10,
  // DECIMAL mặc định bị mysql2 trả về dạng chuỗi -> ép thành số
  decimalNumbers: true,
});

// Chuyển một dòng CSDL (snake_case) sang JSON theo API contract (camelCase)
function mapFeeRow(r) {
  return {
    feeId: r.fee_id,
    semester: r.semester,
    description: r.description,
    amount: Number(r.amount),
    dueDate: r.due_date, // đã định dạng YYYY-MM-DD trong câu SQL
    status: r.status,
  };
}

// totalDue = tổng amount của các khoản chưa PAID (UNPAID + OVERDUE)
function calcTotalDue(fees) {
  return fees.filter((f) => f.status !== 'PAID').reduce((sum, f) => sum + f.amount, 0);
}

const app = express();
app.use(cors());
app.use(express.json());

// Log mỗi request (dùng làm bằng chứng kiểm thử).
// Dùng sự kiện 'close' thay vì 'finish': 'finish' chỉ xảy ra khi gửi được phản hồi,
// nên request bị phía gọi ngắt giữa chừng (ca timeout) sẽ không có log.
app.use((req, res, next) => {
  const start = Date.now();
  res.on('close', () => {
    const result = res.writableFinished ? res.statusCode : 'KHÔNG GỬI ĐƯỢC (phía gọi đã ngắt kết nối)';
    console.log(`[${new Date().toISOString()}] [finance-api] ${req.method} ${req.originalUrl} -> ${result} (${Date.now() - start}ms)`);
  });
  next();
});

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ service: 'finance-api', status: 'UP' });
  } catch (err) {
    res.status(500).json({ service: 'finance-api', status: 'DOWN', message: 'Không kết nối được cơ sở dữ liệu' });
  }
});

app.get('/api/fees/:studentId', async (req, res) => {
  const id = (req.params.studentId || '').trim().toUpperCase();

  if (!STUDENT_ID_REGEX.test(id)) {
    return res.status(400).json({
      error: 'INVALID_STUDENT_ID',
      message: 'Mã sinh viên không hợp lệ. Định dạng đúng: SV + 3 chữ số (ví dụ SV001)',
    });
  }

  if (SIMULATE_DELAY_MS > 0) {
    await new Promise((resolve) => setTimeout(resolve, SIMULATE_DELAY_MS));
    if (res.destroyed) {
      console.log(`[${new Date().toISOString()}] [finance-api] Đã chờ xong ${SIMULATE_DELAY_MS}ms cho ${id} nhưng phía gọi đã ngắt kết nối, bỏ qua`);
      return;
    }
  }

  try {
    // Prepared statement (?) để tránh SQL injection.
    // DATE_FORMAT để tránh lệch múi giờ khi mysql2 chuyển DATE thành đối tượng Date.
    const [rows] = await pool.execute(
      `SELECT fee_id, semester, description, amount,
              DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date, status
         FROM fees
        WHERE student_id = ?
        ORDER BY due_date, fee_id`,
      [id]
    );

    // Finance không biết sinh viên có tồn tại hay không (không truy cập Academic DB),
    // nên không có bản ghi -> 200 với fees rỗng, totalDue = 0 (đúng API contract).
    const fees = rows.map(mapFeeRow);
    res.json({ studentId: id, fees, totalDue: calcTotalDue(fees) });
  } catch (err) {
    console.error('[finance-api] DB error:', err.message);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Lỗi hệ thống khi truy vấn dữ liệu' });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'ROUTE_NOT_FOUND', message: `Không có endpoint ${req.method} ${req.originalUrl}` });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Finance API đang chạy tại http://localhost:${PORT}`);
    if (SIMULATE_DELAY_MS > 0) console.log(`  [TEST] Đang làm chậm phản hồi ${SIMULATE_DELAY_MS}ms`);
  });
}

module.exports = { mapFeeRow, calcTotalDue };
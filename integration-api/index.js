require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const PORT = process.env.PORT || 3000;
const ACADEMIC_URL = process.env.ACADEMIC_URL || 'http://localhost:3001';
const FINANCE_URL = process.env.FINANCE_URL || 'http://localhost:3002';
const TIMEOUT = Number(process.env.REQUEST_TIMEOUT_MS) || 3000;
const STUDENT_ID_REGEX = /^SV\d{3}$/;

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

function log(msg) {
  console.log(`[${new Date().toISOString()}] [integration-api] ${msg}`);
}

// Gọi một service phía sau, có timeout; ghi log API đích + trạng thái + thời gian
async function callService(name, url) {
  const start = Date.now();
  try {
    const r = await axios.get(url, { timeout: TIMEOUT });
    log(`-> ${name} GET ${url} : ${r.status} (${Date.now() - start}ms)`);
    return r.data;
  } catch (err) {
    const status = err.response ? err.response.status : err.code || 'NO_RESPONSE';
    log(`-> ${name} GET ${url} : LỖI ${status} (${Date.now() - start}ms)`);
    throw err;
  }
}

function isTimeout(err) {
  return err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT';
}

app.get('/health', async (req, res) => {
  const check = async (url) => {
    try {
      await axios.get(`${url}/health`, { timeout: TIMEOUT });
      return 'UP';
    } catch {
      return 'DOWN';
    }
  };
  const [academic, finance] = await Promise.all([check(ACADEMIC_URL), check(FINANCE_URL)]);
  res.json({ service: 'integration-api', status: 'UP', dependencies: { academicApi: academic, financeApi: finance } });
});

app.get('/api/portal/students/:id', async (req, res) => {
  const id = (req.params.id || '').trim().toUpperCase();
  log(`Nhận yêu cầu tra cứu sinh viên: ${id}`);

  // 1. Kiểm tra đầu vào
  if (!STUDENT_ID_REGEX.test(id)) {
    return res.status(400).json({
      error: 'INVALID_STUDENT_ID',
      message: 'Mã sinh viên không hợp lệ. Định dạng đúng: SV + 3 chữ số (ví dụ SV001)',
    });
  }

  // 2. Gọi song song hai API, mỗi request có timeout
  const [acad, fin] = await Promise.allSettled([
    callService('Academic API', `${ACADEMIC_URL}/api/students/${id}`),
    callService('Finance API', `${FINANCE_URL}/api/fees/${id}`),
  ]);

  // 3. Academic là nguồn chính: lỗi thì không có dữ liệu để hiển thị
  if (acad.status === 'rejected') {
    const err = acad.reason;
    if (err.response && err.response.status === 404) {
      return res.status(404).json({ error: 'STUDENT_NOT_FOUND', message: `Không tìm thấy sinh viên ${id}` });
    }
    if (isTimeout(err)) {
      return res.status(504).json({ error: 'ACADEMIC_TIMEOUT', message: 'Academic API phản hồi quá thời gian' });
    }
    return res.status(502).json({ error: 'ACADEMIC_UNAVAILABLE', message: 'Không kết nối được Academic API' });
  }

  const student = acad.value;
  const warnings = [];
  let fees = null;
  let totalDue = null;

  // 4. Finance lỗi -> vẫn trả 200 với kết quả một phần
  if (fin.status === 'fulfilled') {
    fees = fin.value.fees || [];
    totalDue = fin.value.totalDue != null ? fin.value.totalDue : null;
  } else if (fin.reason.response && fin.reason.response.status === 404) {
    fees = [];
    totalDue = 0;
  } else {
    warnings.push(isTimeout(fin.reason) ? 'FINANCE_TIMEOUT' : 'FINANCE_UNAVAILABLE');
  }

  // 5. Tổng hợp kết quả
  const partial = warnings.length > 0;
  log(`Hoàn tất ${id}: partial=${partial}`);
  res.json({ student, fees, totalDue, partial, warnings });
});

app.use((req, res) => {
  res.status(404).json({ error: 'ROUTE_NOT_FOUND', message: `Không có endpoint ${req.method} ${req.originalUrl}` });
});

app.listen(PORT, () => {
  console.log(`Integration API đang chạy tại http://localhost:${PORT}`);
  console.log(`  Academic API: ${ACADEMIC_URL}`);
  console.log(`  Finance API : ${FINANCE_URL}`);
  console.log(`  Timeout     : ${TIMEOUT}ms`);
});

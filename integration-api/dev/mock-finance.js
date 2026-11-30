// Finance API giả lập, chỉ để test Integration API khi Finance thật của Hưng chưa xong.
// Chạy: npm run mock-finance (cổng 3002). Ctrl+C để thử ca "Finance ngừng".
const express = require('express');
const app = express();

const data = {
  SV001: [{ feeId: 1, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 12500000, dueDate: '2026-01-15', status: 'UNPAID' }],
  SV002: [{ feeId: 3, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 12500000, dueDate: '2026-01-15', status: 'PAID' }],
};

app.get('/health', (req, res) => res.json({ service: 'mock-finance', status: 'UP' }));
app.get('/api/fees/:studentId', (req, res) => {
  const fees = data[req.params.studentId] || [];
  const totalDue = fees.filter(f => f.status !== 'PAID').reduce((s, f) => s + f.amount, 0);
  res.json({ studentId: req.params.studentId, fees, totalDue });
});
app.listen(3002, () => console.log('Mock Finance API tại http://localhost:3002'));

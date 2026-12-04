/**
 * Dữ liệu giả lập khớp với database/academic_db.sql và database/finance_db.sql
 * Dùng khi chọn "Chế độ Demo (Mock)" để trình diễn độc lập khi chưa bật MySQL/Backend.
 */
const MOCK_STUDENTS = {
  SV001: { studentId: 'SV001', fullName: 'Nguyễn Văn An', email: 'an.nv@example.edu.vn', className: 'K65-CNTT', major: 'Công nghệ thông tin', status: 'ACTIVE' },
  SV002: { studentId: 'SV002', fullName: 'Trần Thị Bình', email: 'binh.tt@example.edu.vn', className: 'K65-CNTT', major: 'Công nghệ thông tin', status: 'ACTIVE' },
  SV003: { studentId: 'SV003', fullName: 'Lê Hoàng Cường', email: 'cuong.lh@example.edu.vn', className: 'K65-KTPM', major: 'Kỹ thuật phần mềm', status: 'ACTIVE' },
  SV004: { studentId: 'SV004', fullName: 'Phạm Thu Dung', email: 'dung.pt@example.edu.vn', className: 'K65-KTPM', major: 'Kỹ thuật phần mềm', status: 'ACTIVE' },
  SV005: { studentId: 'SV005', fullName: 'Vũ Minh Đức', email: 'duc.vm@example.edu.vn', className: 'K64-HTTT', major: 'Hệ thống thông tin', status: 'ACTIVE' },
  SV006: { studentId: 'SV006', fullName: 'Đặng Thị Hà', email: 'ha.dt@example.edu.vn', className: 'K64-HTTT', major: 'Hệ thống thông tin', status: 'ACTIVE' },
  SV007: { studentId: 'SV007', fullName: 'Bùi Quang Huy', email: 'huy.bq@example.edu.vn', className: 'K64-CNTT', major: 'Công nghệ thông tin', status: 'ACTIVE' },
  SV008: { studentId: 'SV008', fullName: 'Hoàng Thị Lan', email: 'lan.ht@example.edu.vn', className: 'K63-KTPM', major: 'Kỹ thuật phần mềm', status: 'ACTIVE' },
  SV009: { studentId: 'SV009', fullName: 'Ngô Đình Nam', email: 'nam.nd@example.edu.vn', className: 'K63-CNTT', major: 'Công nghệ thông tin', status: 'SUSPENDED' },
  SV010: { studentId: 'SV010', fullName: 'Đỗ Thùy Linh', email: 'linh.dt@example.edu.vn', className: 'K66-CNTT', major: 'Công nghệ thông tin', status: 'ACTIVE' },
  SV011: { studentId: 'SV011', fullName: 'Lý Gia Bảo', email: 'bao.lg@example.edu.vn', className: 'K66-KTPM', major: 'Kỹ thuật phần mềm', status: 'ACTIVE' },
  SV012: { studentId: 'SV012', fullName: 'Mai Phương Thảo', email: 'thao.mp@example.edu.vn', className: 'K62-HTTT', major: 'Hệ thống thông tin', status: 'GRADUATED' },
};

const MOCK_FEES = {
  SV001: [
    { feeId: 1, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 12500000, dueDate: '2026-01-15', status: 'UNPAID' },
    { feeId: 2, semester: '2025-2026/1', description: 'Phí bảo hiểm y tế', amount: 800000, dueDate: '2026-01-15', status: 'PAID' },
  ],
  SV002: [
    { feeId: 3, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 12500000, dueDate: '2026-01-15', status: 'PAID' },
  ],
  SV003: [
    { feeId: 4, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 13200000, dueDate: '2026-01-15', status: 'UNPAID' },
  ],
  SV004: [
    { feeId: 5, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 13200000, dueDate: '2026-01-15', status: 'PAID' },
  ],
  SV005: [
    { feeId: 6, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 11800000, dueDate: '2026-01-15', status: 'OVERDUE' },
  ],
  SV006: [
    { feeId: 7, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 11800000, dueDate: '2026-01-15', status: 'UNPAID' },
    { feeId: 8, semester: '2025-2026/1', description: 'Phí thực hành', amount: 1500000, dueDate: '2026-01-15', status: 'UNPAID' },
  ],
  SV007: [
    { feeId: 9, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 12500000, dueDate: '2026-01-15', status: 'PAID' },
  ],
  SV008: [
    { feeId: 10, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 13200000, dueDate: '2026-01-15', status: 'UNPAID' },
  ],
  SV009: [
    { feeId: 11, semester: '2025-2026/1', description: 'Học phí kỳ 1', amount: 12500000, dueDate: '2026-01-15', status: 'OVERDUE' },
  ],
  SV012: [
    { feeId: 12, semester: '2025-2026/1', description: 'Phí cấp bằng', amount: 600000, dueDate: '2026-01-15', status: 'UNPAID' },
  ],
};

export async function fetchMockPortalStudent(studentId, simulateScenario = 'NORMAL') {
  await new Promise((resolve) => setTimeout(resolve, 250));

  if (simulateScenario === 'ACADEMIC_DOWN') {
    return {
      ok: false,
      status: 502,
      latencyMs: 250,
      endpoint: `MOCK GET /api/portal/students/${studentId}`,
      errorCode: 'ACADEMIC_UNAVAILABLE',
      message: 'Không kết nối được Academic API',
      payload: { error: 'ACADEMIC_UNAVAILABLE', message: 'Không kết nối được Academic API' },
    };
  }

  const student = MOCK_STUDENTS[studentId];
  if (!student) {
    return {
      ok: false,
      status: 404,
      latencyMs: 250,
      endpoint: `MOCK GET /api/portal/students/${studentId}`,
      errorCode: 'STUDENT_NOT_FOUND',
      message: `Không tìm thấy sinh viên ${studentId}`,
      payload: { error: 'STUDENT_NOT_FOUND', message: `Không tìm thấy sinh viên ${studentId}` },
    };
  }

  if (simulateScenario === 'FINANCE_DOWN') {
    const payload = {
      student,
      fees: null,
      totalDue: null,
      partial: true,
      warnings: ['FINANCE_UNAVAILABLE'],
    };
    return {
      ok: true,
      status: 200,
      latencyMs: 250,
      endpoint: `MOCK GET /api/portal/students/${studentId}`,
      data: payload,
      payload,
    };
  }

  const fees = MOCK_FEES[studentId] || [];
  const totalDue = fees.filter((f) => f.status !== 'PAID').reduce((sum, f) => sum + f.amount, 0);
  const payload = {
    student,
    fees,
    totalDue,
    partial: false,
    warnings: [],
  };

  return {
    ok: true,
    status: 200,
    latencyMs: 250,
    endpoint: `MOCK GET /api/portal/students/${studentId}`,
    data: payload,
    payload,
  };
}

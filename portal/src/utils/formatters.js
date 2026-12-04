const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

export function formatCurrency(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '—';
  }
  return currencyFormatter.format(Number(amount));
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const parts = String(dateString).split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateString;
}

export const STUDENT_STATUS_META = {
  ACTIVE: { label: 'Đang học', tone: 'success' },
  SUSPENDED: { label: 'Tạm đình chỉ', tone: 'warning' },
  GRADUATED: { label: 'Đã tốt nghiệp', tone: 'info' },
};

export const FEE_STATUS_META = {
  PAID: { label: 'Đã đóng', tone: 'success' },
  UNPAID: { label: 'Chưa đóng', tone: 'warning' },
  OVERDUE: { label: 'Quá hạn', tone: 'danger' },
};

export function getStudentStatusMeta(status) {
  return STUDENT_STATUS_META[status] || { label: status || 'Không rõ', tone: 'neutral' };
}

export function getFeeStatusMeta(status) {
  return FEE_STATUS_META[status] || { label: status || 'Không rõ', tone: 'neutral' };
}

import React from 'react';

const ERROR_DETAILS = {
  INVALID_STUDENT_ID: {
    title: 'Mã sinh viên không hợp lệ (HTTP 400)',
    tone: 'warning',
    hint: 'Kiểm tra lại định dạng mã sinh viên: bắt đầu bằng SV theo sau là đúng 3 chữ số (ví dụ: SV001).',
  },
  STUDENT_NOT_FOUND: {
    title: 'Không tìm thấy sinh viên (HTTP 404)',
    tone: 'info',
    hint: 'Mã sinh viên này chưa có trong Academic DB. Bạn có thể thử SV001–SV012.',
  },
  ACADEMIC_UNAVAILABLE: {
    title: 'Dịch vụ Đào tạo không phản hồi (HTTP 502)',
    tone: 'danger',
    hint: 'Integration API không kết nối được Academic API (port 3001). Hãy kiểm tra service academic-api đang chạy.',
  },
  ACADEMIC_TIMEOUT: {
    title: 'Dịch vụ Đào tạo quá thời gian chờ (HTTP 504)',
    tone: 'danger',
    hint: 'Academic API xử lý vượt quá timeout cấu hình tại Integration API.',
  },
  PORTAL_TIMEOUT: {
    title: 'Hết thời gian chờ kết nối (504)',
    tone: 'danger',
    hint: 'Integration API phản hồi chậm hơn thời gian chờ của Portal.',
  },
  INTEGRATION_UNREACHABLE: {
    title: 'Không kết nối được Integration API',
    tone: 'danger',
    hint: 'Hãy đảm bảo Integration API (port 3000) đã khởi động, hoặc chuyển sang chế độ "Dữ liệu mẫu (Mock)" ở góc trên để xem demo.',
  },
};

export default function ErrorBanner({ error }) {
  if (!error) return null;

  const meta = ERROR_DETAILS[error.errorCode] || {
    title: `Đã xảy ra lỗi (${error.status || 'Lỗi mạng'})`,
    tone: 'danger',
    hint: 'Vui lòng kiểm tra log của Integration API và các dịch vụ liên quan.',
  };

  return (
    <section className={`error-banner error-banner--${meta.tone}`} role="alert">
      <div className="error-banner__header">
        <strong>{meta.title}</strong>
        {error.errorCode && <code className="error-code">{error.errorCode}</code>}
      </div>
      <p className="error-banner__message">{error.message}</p>
      <p className="error-banner__hint">{meta.hint}</p>
    </section>
  );
}

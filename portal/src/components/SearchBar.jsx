import React from 'react';

const QUICK_SAMPLES = [
  { id: 'SV001', hint: 'Đầy đủ (có nợ)' },
  { id: 'SV002', hint: 'Đã đóng đủ' },
  { id: 'SV005', hint: 'Quá hạn' },
  { id: 'SV010', hint: 'Chưa có học phí' },
  { id: 'SV999', hint: 'Không tồn tại (404)' },
  { id: 'ABC', hint: 'Sai định dạng' },
];

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  onQuickSelect,
  onReset,
  validationError,
  loading,
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <section className="card search-card" aria-labelledby="search-heading">
      <div className="search-card__header">
        <div>
          <h2 id="search-heading" className="section-title">Tra cứu thông tin tổng hợp sinh viên</h2>
          <p className="section-subtitle">
            Nhập mã sinh viên theo định dạng <code>SV + 3 chữ số</code> (ví dụ: <code>SV001</code>). Portal sẽ gửi yêu cầu qua Integration API để lấy song song thông tin học vụ và học phí.
          </p>
        </div>
      </div>

      <form className="search-form" onSubmit={handleFormSubmit} noValidate>
        <div className="search-input-group">
          <label htmlFor="student-id-input" className="sr-only">
            Mã sinh viên
          </label>
          <input
            id="student-id-input"
            type="text"
            className={`search-input ${validationError ? 'has-error' : ''}`}
            placeholder="Nhập mã sinh viên (ví dụ: SV001)..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={loading}
            autoComplete="off"
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? 'student-id-error' : undefined}
          />
          {value && (
            <button
              type="button"
              className="clear-input-btn"
              onClick={onReset}
              disabled={loading}
              aria-label="Xóa nội dung đã nhập"
            >
              ×
            </button>
          )}
        </div>

        <button type="submit" className="primary-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Đang tra cứu...
            </>
          ) : (
            'Tra cứu'
          )}
        </button>
      </form>

      {validationError && (
        <div id="student-id-error" className="inline-error" role="alert">
          <span className="inline-error__badge">Lỗi nhập liệu</span>
          <span>{validationError}</span>
        </div>
      )}

      <div className="quick-samples">
        <span className="quick-samples__label">Mẫu thử nhanh:</span>
        <div className="quick-samples__list">
          {QUICK_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className="sample-chip"
              onClick={() => onQuickSelect(sample.id)}
              disabled={loading}
              title={sample.hint}
            >
              <strong>{sample.id}</strong>
              <span>{sample.hint}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

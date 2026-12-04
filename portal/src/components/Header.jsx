import React from 'react';

function StatusDot({ label, status }) {
  const normalized = (status || 'UNKNOWN').toUpperCase();
  let tone = 'neutral';
  if (normalized === 'UP') tone = 'up';
  else if (normalized === 'DOWN') tone = 'down';

  return (
    <span className={`health-pill health-pill--${tone}`} title={`${label}: ${normalized}`}>
      <span className="health-dot" aria-hidden="true" />
      <span>{label}: {normalized}</span>
    </span>
  );
}

export default function Header({
  mode,
  onModeChange,
  mockScenario,
  onMockScenarioChange,
  health,
  healthLoading,
  onRefreshHealth,
  apiBaseUrl,
}) {
  return (
    <header className="portal-header">
      <div className="portal-header__inner">
        <div className="portal-brand">
          <div className="portal-logo" aria-hidden="true">SV</div>
          <div>
            <p className="portal-eyebrow">Nhập môn Tích hợp hệ thống · Nhóm 10 · Chủ đề 04</p>
            <h1 className="portal-title">Cổng thông tin Sinh viên &amp; Học phí</h1>
          </div>
        </div>

        <div className="portal-controls">
          <div className="mode-switch" role="group" aria-label="Nguồn dữ liệu">
            <button
              type="button"
              className={`mode-btn ${mode === 'REAL' ? 'is-active' : ''}`}
              onClick={() => onModeChange('REAL')}
              title={`Kết nối trực tiếp tới Integration API (${apiBaseUrl})`}
            >
              Integration API
            </button>
            <button
              type="button"
              className={`mode-btn ${mode === 'MOCK' ? 'is-active' : ''}`}
              onClick={() => onModeChange('MOCK')}
              title="Dùng dữ liệu mẫu cục bộ để trình diễn độc lập"
            >
              Dữ liệu mẫu (Mock)
            </button>
          </div>

          {mode === 'MOCK' && (
            <select
              className="scenario-select"
              value={mockScenario}
              onChange={(e) => onMockScenarioChange(e.target.value)}
              aria-label="Kịch bản mô phỏng"
            >
              <option value="NORMAL">Kịch bản: Bình thường</option>
              <option value="FINANCE_DOWN">Mô phỏng: Tắt Finance API (Partial 200)</option>
              <option value="ACADEMIC_DOWN">Mô phỏng: Tắt Academic API (502)</option>
            </select>
          )}
        </div>
      </div>

      {mode === 'REAL' && (
        <div className="health-bar">
          <div className="health-bar__inner">
            <span className="health-bar__label">Trạng thái dịch vụ ({apiBaseUrl}):</span>
            <div className="health-pills">
              <StatusDot label="Integration (:3000)" status={health?.integration} />
              <StatusDot label="Academic (:3001)" status={health?.academic} />
              <StatusDot label="Finance (:3002)" status={health?.finance} />
            </div>
            <button
              type="button"
              className="health-refresh-btn"
              onClick={onRefreshHealth}
              disabled={healthLoading}
            >
              {healthLoading ? 'Đang kiểm tra...' : 'Kiểm tra /health'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

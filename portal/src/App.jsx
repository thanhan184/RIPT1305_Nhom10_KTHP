import React, { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import StudentCard from './components/StudentCard';
import FeesSection from './components/FeesSection';
import ErrorBanner from './components/ErrorBanner';
import ApiInspector from './components/ApiInspector';
import { validateStudentId } from './utils/validators';
import { checkSystemHealth, fetchPortalStudent, getApiBaseUrl } from './services/portalApi';
import { fetchMockPortalStudent } from './services/mockData';

export default function App() {
  const [mode, setMode] = useState('REAL'); // 'REAL' | 'MOCK'
  const [mockScenario, setMockScenario] = useState('NORMAL'); // 'NORMAL' | 'FINANCE_DOWN' | 'ACADEMIC_DOWN'
  const [inputId, setInputId] = useState('');
  const [validationError, setValidationError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [trace, setTrace] = useState(null);

  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(false);

  const refreshHealth = useCallback(async () => {
    setHealthLoading(true);
    const status = await checkSystemHealth();
    setHealth(status);
    setHealthLoading(false);
  }, []);

  useEffect(() => {
    if (mode === 'REAL') {
      refreshHealth();
    }
  }, [mode, refreshHealth]);

  const executeLookup = useCallback(
    async (rawValue) => {
      const check = validateStudentId(rawValue);
      if (!check.valid) {
        setValidationError(check.error);
        setResult(null);
        setApiError(null);
        setTrace(null);
        return;
      }

      setInputId(check.normalized);
      setValidationError(null);
      setApiError(null);
      setLoading(true);

      const response =
        mode === 'MOCK'
          ? await fetchMockPortalStudent(check.normalized, mockScenario)
          : await fetchPortalStudent(check.normalized);

      setLoading(false);
      setTrace(response);

      if (!response.ok) {
        setResult(null);
        setApiError(response);
        return;
      }

      setResult(response.data);
      if (mode === 'REAL') {
        refreshHealth();
      }
    },
    [mode, mockScenario, refreshHealth]
  );

  const handleInputChange = (val) => {
    setInputId(val);
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleQuickSelect = (sampleId) => {
    setInputId(sampleId);
    executeLookup(sampleId);
  };

  const handleReset = () => {
    setInputId('');
    setValidationError(null);
    setResult(null);
    setApiError(null);
    setTrace(null);
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setValidationError(null);
    setApiError(null);
    setResult(null);
    setTrace(null);
  };

  return (
    <div className="portal-app">
      <Header
        mode={mode}
        onModeChange={handleModeChange}
        mockScenario={mockScenario}
        onMockScenarioChange={setMockScenario}
        health={health}
        healthLoading={healthLoading}
        onRefreshHealth={refreshHealth}
        apiBaseUrl={getApiBaseUrl()}
      />

      <main className="portal-main">
        {mode === 'MOCK' && (
          <div className="mock-notice" role="note">
            <strong>Đang chạy ở Chế độ Dữ liệu mẫu (Mock):</strong> Dùng để kiểm thử/trình diễn giao diện Portal độc lập khi chưa khởi động MySQL hoặc các API phía sau.
          </div>
        )}

        <SearchBar
          value={inputId}
          onChange={handleInputChange}
          onSubmit={executeLookup}
          onQuickSelect={handleQuickSelect}
          onReset={handleReset}
          validationError={validationError}
          loading={loading}
        />

        {apiError && <ErrorBanner error={apiError} />}

        {result && (
          <div className="results-grid">
            <StudentCard student={result.student} />
            <FeesSection
              fees={result.fees}
              totalDue={result.totalDue}
              partial={Boolean(result.partial)}
              warnings={result.warnings}
            />
          </div>
        )}

        {!result && !apiError && !loading && (
          <section className="card empty-guide">
            <h3>Hướng dẫn sử dụng nhanh</h3>
            <ul>
              <li>Nhập mã sinh viên (ví dụ <code>SV001</code>) và nhấn <strong>Tra cứu</strong> hoặc chọn nhanh từ các thẻ mẫu ở trên.</li>
              <li><code>SV001</code>–<code>SV009</code>, <code>SV012</code>: Có đầy đủ thông tin học vụ và các khoản học phí.</li>
              <li><code>SV010</code>, <code>SV011</code>: Có thông tin sinh viên nhưng chưa phát sinh khoản học phí.</li>
              <li><code>SV999</code>: Không tồn tại trong Academic DB (hiển thị lỗi <code>404 STUDENT_NOT_FOUND</code>).</li>
              <li>Tắt <code>finance-api</code> rồi tra cứu <code>SV001</code> để quan sát cơ chế <strong>kết quả một phần</strong> (<code>partial: true</code>).</li>
            </ul>
          </section>
        )}

        <ApiInspector trace={trace} />
      </main>

      <footer className="portal-footer">
        <p>
          Nhóm 10 · Chủ đề 04: Tích hợp ứng dụng thông qua REST API và cổng thông tin Portal · Frontend: Bùi Thị Vân Anh
        </p>
      </footer>
    </div>
  );
}

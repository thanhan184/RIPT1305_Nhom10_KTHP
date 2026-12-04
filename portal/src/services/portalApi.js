const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const REQUEST_TIMEOUT_MS = Number(import.meta.env.VITE_REQUEST_TIMEOUT_MS) || 5000;

export function getApiBaseUrl() {
  return API_BASE_URL;
}

/**
 * Kiểm tra trạng thái hoạt động của Integration API và hai service phía sau (/health).
 */
export async function checkSystemHealth() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal });
    const data = await res.json();
    return {
      reachable: true,
      integration: data.status || 'UP',
      academic: data.dependencies?.academicApi || 'UNKNOWN',
      finance: data.dependencies?.financeApi || 'UNKNOWN',
    };
  } catch {
    return {
      reachable: false,
      integration: 'DOWN',
      academic: 'UNKNOWN',
      finance: 'UNKNOWN',
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Gọi Integration API: GET /api/portal/students/:id
 * Chuẩn hóa kết quả trả về cho giao diện xử lý thống nhất (200 đầy đủ, 200 một phần, 400, 404, 502, 504, 500, mất kết nối).
 */
export async function fetchPortalStudent(studentId) {
  const url = `${API_BASE_URL}/api/portal/students/${encodeURIComponent(studentId)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const start = performance.now();

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    const latencyMs = Math.round(performance.now() - start);
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        latencyMs,
        endpoint: `GET ${url}`,
        errorCode: payload?.error || `HTTP_${response.status}`,
        message: payload?.message || `Máy chủ trả về mã lỗi ${response.status}.`,
        payload,
      };
    }

    return {
      ok: true,
      status: response.status,
      latencyMs,
      endpoint: `GET ${url}`,
      data: payload,
      payload,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    if (err.name === 'AbortError') {
      return {
        ok: false,
        status: 504,
        latencyMs,
        endpoint: `GET ${url}`,
        errorCode: 'PORTAL_TIMEOUT',
        message: `Yêu cầu tới Integration API vượt quá thời gian chờ (${REQUEST_TIMEOUT_MS}ms).`,
        payload: null,
      };
    }

    return {
      ok: false,
      status: 0,
      latencyMs,
      endpoint: `GET ${url}`,
      errorCode: 'INTEGRATION_UNREACHABLE',
      message: `Không thể kết nối tới Integration API tại ${API_BASE_URL}. Vui lòng kiểm tra service đang chạy.`,
      payload: null,
    };
  } finally {
    clearTimeout(timer);
  }
}

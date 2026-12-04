export const STUDENT_ID_REGEX = /^SV\d{3}$/;

/**
 * Kiểm tra định dạng mã sinh viên ở phía Frontend.
 * - Không được để trống.
 * - Chuẩn hóa trim + uppercase.
 * - Phải khớp định dạng ^SV\d{3}$ (ví dụ: SV001).
 */
export function validateStudentId(rawInput) {
  const normalized = (rawInput || '').trim().toUpperCase();

  if (!normalized) {
    return {
      valid: false,
      normalized: '',
      error: 'Vui lòng nhập mã sinh viên (không được để trống).',
    };
  }

  if (!STUDENT_ID_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: `Mã sinh viên "${normalized}" không đúng định dạng. Định dạng hợp lệ: SV + 3 chữ số (ví dụ: SV001, SV010).`,
    };
  }

  return {
    valid: true,
    normalized,
    error: null,
  };
}

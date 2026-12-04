import React from 'react';
import { formatCurrency, formatDate, getFeeStatusMeta } from '../utils/formatters';

const WARNING_LABELS = {
  FINANCE_TIMEOUT: 'Dịch vụ Tài chính (Finance API) phản hồi quá thời gian quy định.',
  FINANCE_UNAVAILABLE: 'Dịch vụ Tài chính (Finance API) hiện không kết nối được hoặc đang ngừng hoạt động.',
};

export default function FeesSection({ fees, totalDue, partial, warnings }) {
  // Trường hợp kết quả một phần: Academic thành công nhưng Finance lỗi/timeout
  if (partial) {
    return (
      <section className="card fees-card" aria-labelledby="fees-heading">
        <div className="card-header">
          <div>
            <p className="card-source-tag">Nguồn: Finance API (port 3002)</p>
            <h3 id="fees-heading" className="card-title">Thông tin học phí</h3>
          </div>
          <span className="badge badge--warning">Kết quả một phần</span>
        </div>

        <div className="partial-warning" role="status">
          <div className="partial-warning__title">
            Không lấy được học phí — Đang hiển thị kết quả một phần
          </div>
          <p className="partial-warning__desc">
            Thông tin sinh viên từ Academic API đã được tải thành công, nhưng Integration API không nhận được dữ liệu từ Finance API.
          </p>
          {Array.isArray(warnings) && warnings.length > 0 && (
            <ul className="warning-list">
              {warnings.map((code) => (
                <li key={code}>
                  <code>{code}</code>: {WARNING_LABELS[code] || 'Không thể truy xuất dữ liệu tài chính.'}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    );
  }

  const feeList = Array.isArray(fees) ? fees : [];
  const paidTotal = feeList
    .filter((f) => f.status === 'PAID')
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const resolvedTotalDue = totalDue !== null && totalDue !== undefined
    ? Number(totalDue)
    : feeList.filter((f) => f.status !== 'PAID').reduce((sum, f) => sum + Number(f.amount || 0), 0);

  return (
    <section className="card fees-card" aria-labelledby="fees-heading">
      <div className="card-header">
        <div>
          <p className="card-source-tag">Nguồn: Finance API (port 3002)</p>
          <h3 id="fees-heading" className="card-title">Tổng hợp học phí</h3>
        </div>
        <span className={`badge ${resolvedTotalDue > 0 ? 'badge--warning' : 'badge--success'}`}>
          {resolvedTotalDue > 0 ? 'Còn khoản cần đóng' : 'Không còn công nợ'}
        </span>
      </div>

      <div className="kpi-row">
        <div className="kpi-box">
          <span className="kpi-label">Số khoản ghi nhận</span>
          <strong className="kpi-value">{feeList.length} khoản</strong>
        </div>
        <div className="kpi-box">
          <span className="kpi-label">Đã thanh toán</span>
          <strong className="kpi-value kpi-value--paid">{formatCurrency(paidTotal)}</strong>
        </div>
        <div className="kpi-box kpi-box--highlight">
          <span className="kpi-label">Tổng còn phải đóng (totalDue)</span>
          <strong className={`kpi-value ${resolvedTotalDue > 0 ? 'kpi-value--due' : 'kpi-value--paid'}`}>
            {formatCurrency(resolvedTotalDue)}
          </strong>
        </div>
      </div>

      {feeList.length === 0 ? (
        <div className="empty-fees">
          <p className="empty-fees__title">Chưa có khoản học phí</p>
          <p className="empty-fees__desc">
            Sinh viên này chưa phát sinh khoản thu nào trong cơ sở dữ liệu Finance DB.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="fees-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Học kỳ</th>
                <th>Nội dung khoản thu</th>
                <th>Hạn đóng</th>
                <th className="text-right">Số tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {feeList.map((fee) => {
                const meta = getFeeStatusMeta(fee.status);
                return (
                  <tr key={fee.feeId}>
                    <td><code>#{fee.feeId}</code></td>
                    <td>{fee.semester}</td>
                    <td>{fee.description}</td>
                    <td>{formatDate(fee.dueDate)}</td>
                    <td className="text-right font-mono">{formatCurrency(fee.amount)}</td>
                    <td>
                      <span className={`badge badge--${meta.tone}`}>
                        {meta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

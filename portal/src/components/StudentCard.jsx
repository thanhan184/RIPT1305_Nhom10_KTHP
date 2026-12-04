import React from 'react';
import { getStudentStatusMeta } from '../utils/formatters';

export default function StudentCard({ student }) {
  if (!student) return null;

  const statusMeta = getStudentStatusMeta(student.status);

  return (
    <section className="card student-card" aria-labelledby="student-info-heading">
      <div className="card-header">
        <div>
          <p className="card-source-tag">Nguồn: Academic API (port 3001)</p>
          <h3 id="student-info-heading" className="card-title">Thông tin sinh viên</h3>
        </div>
        <span className={`badge badge--${statusMeta.tone}`}>
          {statusMeta.label} ({student.status})
        </span>
      </div>

      <div className="student-identity">
        <div className="student-avatar" aria-hidden="true">
          {student.fullName ? student.fullName.trim().split(' ').slice(-1)[0][0] : 'S'}
        </div>
        <div>
          <div className="student-name">{student.fullName}</div>
          <div className="student-id-code">Mã sinh viên: <strong>{student.studentId}</strong></div>
        </div>
      </div>

      <dl className="info-grid">
        <div className="info-item">
          <dt>Lớp hành chính</dt>
          <dd>{student.className}</dd>
        </div>
        <div className="info-item">
          <dt>Ngành học</dt>
          <dd>{student.major}</dd>
        </div>
        <div className="info-item info-item--full">
          <dt>Email sinh viên</dt>
          <dd>{student.email}</dd>
        </div>
      </dl>
    </section>
  );
}

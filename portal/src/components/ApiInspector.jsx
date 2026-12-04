import React, { useState } from 'react';

export default function ApiInspector({ trace }) {
  const [open, setOpen] = useState(false);

  if (!trace) return null;

  return (
    <section className="card inspector-card">
      <button
        type="button"
        className="inspector-toggle"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <span>
          <strong>Chi tiết kỹ thuật REST API</strong>
          {' · '}
          <code>{trace.endpoint}</code>
          {' · '}
          <span>HTTP {trace.status || 'ERR'}</span>
          {' · '}
          <span>{trace.latencyMs}ms</span>
        </span>
        <span>{open ? 'Ẩn JSON ▲' : 'Xem JSON ▼'}</span>
      </button>

      {open && (
        <pre className="inspector-json">
          {JSON.stringify(trace.payload ?? { error: trace.errorCode, message: trace.message }, null, 2)}
        </pre>
      )}
    </section>
  );
}

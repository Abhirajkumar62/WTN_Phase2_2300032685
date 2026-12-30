import React from 'react';

export function fmtDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fmtMoney(value) {
  const n = Number(value || 0);
  return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

export function daysUntil(value) {
  if (!value) return null;
  const due = new Date(value);
  if (Number.isNaN(due.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.round((due - today) / 86400000);
}

export function Badge({ value }) {
  const label = String(value || '—').replaceAll('_', ' ');
  const key = String(value || '').toUpperCase();
  let tone = 'neutral';
  if (['AVAILABLE', 'RETURNED', 'PAID', 'APPROVED', 'COLLECTED', 'ACTIVE', 'COMPLETED'].includes(key)) tone = 'green';
  else if (['ISSUED', 'PENDING', 'RESERVED', 'RENEWED'].includes(key)) tone = 'amber';
  else if (['OVERDUE', 'UNPAID', 'REJECTED', 'INACTIVE', 'CANCELLED', 'CANCELED'].includes(key)) tone = 'red';
  else if (['WAIVED', 'ADMIN', 'FACULTY'].includes(key)) tone = 'violet';
  else if (['STUDENT'].includes(key)) tone = 'blue';
  return <span className={`badge badge-${tone}`}><span className="badge-dot" />{label}</span>;
}

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="state-box" role="status">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ icon = 'book', title, hint, action }) {
  return (
    <div className="state-box">
      <div className="state-icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13ZM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
        </svg>
      </div>
      <h3>{title}</h3>
      {hint && <p>{hint}</p>}
      {action}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="alert alert-error" role="alert">
      <span>{message}</span>
      {onRetry && <button className="btn btn-ghost btn-sm" onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function pick(obj, keys, fallback = 0) {
  if (!obj || typeof obj !== 'object') return fallback;
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null) return obj[key];
    // also look one level deep (e.g. { stats: { totalBooks } })
    for (const val of Object.values(obj)) {
      if (val && typeof val === 'object' && !Array.isArray(val) && val[key] !== undefined && val[key] !== null) return val[key];
    }
  }
  return fallback;
}

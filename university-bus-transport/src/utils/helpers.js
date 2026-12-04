export const EXPIRY_WARNING_DAYS = 30;

const pad = (n) => String(n).padStart(2, '0');

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const parseDate = (s) => {
  if (!s) return null;
  const [y, m, d] = String(s).split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

export const formatDate = (s) => {
  const d = parseDate(s);
  return d
    ? d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';
};

export const formatTime = (hhmm) => {
  if (!hhmm) return '—';
  const [h, m] = hhmm.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${pad(h % 12 || 12)}:${pad(m)} ${ap}`;
};

export const daysUntil = (s) => {
  const d = parseDate(s);
  if (!d) return null;
  return Math.round((d - parseDate(todayISO())) / 86400000);
};

export const docStatus = (expiry) => {
  const n = daysUntil(expiry);
  if (n === null) return 'Valid';
  if (n < 0) return 'Expired';
  if (n <= EXPIRY_WARNING_DAYS) return 'Expiring Soon';
  return 'Valid';
};

export const expiryLabel = (expiry) => {
  const n = daysUntil(expiry);
  if (n === null) return '';
  if (n < 0) return `Expired ${-n} day${-n === 1 ? '' : 's'} ago`;
  if (n === 0) return 'Expires today';
  return `Expires in ${n} day${n === 1 ? '' : 's'}`;
};

export const addYears = (dateStr, n) => {
  const [y, m, d] = dateStr.split('-');
  return `${Number(y) + n}-${m}-${d}`;
};

export const nextId = (prefix, items, width = 3) => {
  const max = items.reduce((m, i) => {
    const n = parseInt(String(i.id).replace(/\D/g, ''), 10);
    return Number.isNaN(n) ? m : Math.max(m, n);
  }, 0);
  return `${prefix}${String(max + 1).padStart(width, '0')}`;
};

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export const timeAgo = (iso) => {
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d > 1 ? 's' : ''} ago`;
};

export const serviceLength = (dateStr) => {
  const d = parseDate(dateStr);
  if (!d) return '—';
  const t = new Date();
  let months = (t.getFullYear() - d.getFullYear()) * 12 + t.getMonth() - d.getMonth();
  if (t.getDate() < d.getDate()) months -= 1;
  months = Math.max(0, months);
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (!y) return `${m} mo`;
  return `${y} yr${y > 1 ? 's' : ''}${m ? ` ${m} mo` : ''}`;
};

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export const formatBytes = (n = 0) =>
  n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`;

export function downloadCsv(filename, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(esc).join(',')).join('\r\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

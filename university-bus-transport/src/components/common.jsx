import { Link } from 'react-router-dom';
import { Search, ArrowLeft, Inbox, Eye, Pencil, Trash2 } from 'lucide-react';
import { initials } from '../utils/helpers.js';

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="page-head">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

export function BackLink({ to, label }) {
  return (
    <Link to={to} className="back-link">
      <ArrowLeft size={16} /> {label}
    </Link>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, message, action }) {
  return (
    <div className="empty">
      <Icon size={38} />
      <h4>{title}</h4>
      {message && <p>{message}</p>}
      {action && <div style={{ marginTop: 14 }}>{action}</div>}
    </div>
  );
}

export function InfoItem({ label, children }) {
  const blank = children === undefined || children === null || children === '';
  return (
    <div className="info-item">
      <span className="info-label">{label}</span>
      <div className="info-value">{blank ? '—' : children}</div>
    </div>
  );
}

export function Avatar({ name, size = 36 }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials(name)}
    </span>
  );
}

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="search">
      <Search size={16} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, sub, tone = 'blue', to, onClick, active }) {
  const body = (
    <>
      <span className={`stat-icon tone-${tone}`}><Icon size={24} /></span>
      <span>
        <span className="stat-label" style={{ display: 'block' }}>{label}</span>
        <span className="stat-value" style={{ display: 'block' }}>{value}</span>
        {sub && <span className={`stat-sub txt-${tone}`}>{sub}</span>}
      </span>
    </>
  );
  if (to) return <Link to={to} className="stat-card">{body}</Link>;
  if (onClick) return <button type="button" className={`stat-card${active ? ' active' : ''}`} onClick={onClick}>{body}</button>;
  return <div className="stat-card">{body}</div>;
}

export function RowActions({ onView, onEdit, onDelete, what = '' }) {
  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };
  return (
    <div className="row-actions">
      {onView && (
        <button type="button" className="icon-btn" title="View details" aria-label={`View ${what}`.trim()} onClick={stop(onView)}>
          <Eye size={16} />
        </button>
      )}
      {onEdit && (
        <button type="button" className="icon-btn" title="Edit" aria-label={`Edit ${what}`.trim()} onClick={stop(onEdit)}>
          <Pencil size={16} />
        </button>
      )}
      {onDelete && (
        <button type="button" className="icon-btn danger" title="Delete" aria-label={`Delete ${what}`.trim()} onClick={stop(onDelete)}>
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
}

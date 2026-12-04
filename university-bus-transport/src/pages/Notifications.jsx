import { Link } from 'react-router-dom';
import { BellRing, CircleCheck, FileText, MessageCircle } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { PageHeader, EmptyState } from '../components/common.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { expiryLabel, formatDate } from '../utils/helpers.js';

export default function Notifications() {
  const { documents, ownerLabel, ownerName } = useData();
  const alerts = documents.filter((d) => d.status !== 'Valid').sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

  return (
    <>
      <PageHeader title="Notifications" subtitle="Document expiry alerts generated from your records" />
      <div className="notice info">
        <MessageCircle size={16} style={{ flex: 'none', marginTop: 2 }} />
        <span>WhatsApp notifications to students and staff (WhatsApp Business API) are <b>planned</b> and not part of this version. This page shows in-app alerts only.</span>
      </div>
      <section className="card">
        <div className="card-head"><h3 className="card-title"><BellRing size={16} style={{ verticalAlign: -3 }} /> Document alerts ({alerts.length})</h3></div>
        {alerts.length === 0 ? (
          <EmptyState icon={CircleCheck} title="All clear" message="No documents are expired or expiring within 30 days." />
        ) : (
          <ul className="alert-list">
            {alerts.map((d) => (
              <li key={d.id}>
                <Link to={`/documents/${d.id}`}>
                  <span className={`stat-icon tone-${d.status === 'Expired' ? 'red' : 'amber'}`} style={{ width: 38, height: 38 }}><FileText size={18} /></span>
                  <span className="alert-main">
                    <span className="alert-title">{d.type} – {ownerLabel(d)}</span>
                    <span className="cell-sub" style={{ display: 'block' }}>{ownerName(d)} · {d.id} · {expiryLabel(d.expiryDate)} ({formatDate(d.expiryDate)})</span>
                  </span>
                  <StatusBadge status={d.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

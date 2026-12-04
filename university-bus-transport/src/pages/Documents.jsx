import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, FileText, Files, ShieldCheck, Clock, TriangleAlert } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { PageHeader, SearchBox, RowActions, EmptyState, StatCard } from '../components/common.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DocumentForm from '../components/forms/DocumentForm.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { ALL_DOC_TYPES, DOC_STATUSES } from '../utils/constants.js';
import { expiryLabel, formatDate } from '../utils/helpers.js';

export default function Documents() {
  const { documents, stats, ownerLabel, getDriver, deleteDocument } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState(params.get('status') || 'All');
  const [type, setType] = useState('All');
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return documents.filter((d) => {
      if (status === 'attention' ? d.status === 'Valid' : status !== 'All' && d.status !== status) return false;
      if (type !== 'All' && d.type !== type) return false;
      if (!s) return true;
      const driverName = d.entityType === 'Driver' ? getDriver(d.entityId)?.name || '' : '';
      return [ownerLabel(d), d.type, d.id, d.docNumber, driverName].some((x) => x.toLowerCase().includes(s));
    });
  }, [documents, q, status, type, ownerLabel, getDriver]);

  const confirmDelete = () => {
    deleteDocument(toDelete.id);
    toast(`Document ${toDelete.id} deleted`);
    setToDelete(null);
  };

  return (
    <>
      <PageHeader
        title="Documents"
        subtitle="RC, insurance, PUC, permit, fitness and driving licence records"
        actions={<button type="button" className="btn btn-primary" onClick={() => setForm('new')}><Plus size={17} /> Add Document</button>}
      />

      <section className="stat-grid four">
        <StatCard icon={Files} tone="blue" label="Total Documents" value={stats.totalDocuments} onClick={() => setStatus('All')} active={status === 'All'} />
        <StatCard icon={ShieldCheck} tone="green" label="Valid" value={stats.validDocs} onClick={() => setStatus('Valid')} active={status === 'Valid'} />
        <StatCard icon={Clock} tone="amber" label="Expiring Soon" value={stats.soonDocs} sub="within 30 days" onClick={() => setStatus('Expiring Soon')} active={status === 'Expiring Soon'} />
        <StatCard icon={TriangleAlert} tone="red" label="Expired" value={stats.expiredDocs} onClick={() => setStatus('Expired')} active={status === 'Expired'} />
      </section>

      <section className="card">
        <div className="toolbar">
          <SearchBox value={q} onChange={setQ} placeholder="Search by bus number or document type" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="All">All statuses</option>
            {DOC_STATUSES.map((s) => <option key={s}>{s}</option>)}
            <option value="attention">Needs attention (expiring + expired)</option>
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by document type">
            <option value="All">All types</option>
            {ALL_DOC_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <span className="spacer" />
          <span className="result-count">{rows.length} of {documents.length} documents</span>
        </div>
        <div className="table-wrap">
          {rows.length === 0 ? (
            <EmptyState icon={FileText} title="No documents found" message="Try a different search or filter." />
          ) : (
            <table>
              <thead>
                <tr><th>Document ID</th><th>Bus No. / Driver ID</th><th>Document Type</th><th>Issue Date</th><th>Expiry Date</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id} className="clickable" onClick={() => navigate(`/documents/${d.id}`)}>
                    <td className="cell-strong nowrap">{d.id}</td>
                    <td>
                      <div style={{ fontWeight: 600 }} className="nowrap">{ownerLabel(d)}</div>
                      {d.entityType === 'Driver' && <div className="cell-sub">{getDriver(d.entityId)?.name}</div>}
                    </td>
                    <td>{d.type}</td>
                    <td className="nowrap">{formatDate(d.issueDate)}</td>
                    <td className="nowrap">
                      {formatDate(d.expiryDate)}
                      {d.status !== 'Valid' && <div className={`cell-sub ${d.status === 'Expired' ? 'txt-red' : 'txt-amber'}`} style={{ fontWeight: 600 }}>{expiryLabel(d.expiryDate)}</div>}
                    </td>
                    <td><StatusBadge status={d.status} /></td>
                    <td><RowActions what={`document ${d.id}`} onView={() => navigate(`/documents/${d.id}`)} onEdit={() => setForm(d)} onDelete={() => setToDelete(d)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {form && <DocumentForm doc={form === 'new' ? null : form} onClose={() => setForm(null)} />}
      {toDelete && (
        <ConfirmDialog
          title="Delete document?"
          message={`Delete document ${toDelete.id} (${toDelete.type} – ${ownerLabel(toDelete)})? This cannot be undone.`}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2, FileText, Download, Upload, Info, Paperclip } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { BackLink, EmptyState, InfoItem } from '../components/common.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DocumentForm from '../components/forms/DocumentForm.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { DOC_TYPE_LABELS } from '../utils/constants.js';
import { expiryLabel, formatBytes, formatDate } from '../utils/helpers.js';

// PDFs embedded from data: URLs are blocked by some browsers, so use a blob URL.
function useBlobUrl(file) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!file?.dataUrl) return undefined;
    let revoke = null;
    let cancelled = false;
    fetch(file.dataUrl)
      .then((r) => r.blob())
      .then((b) => {
        if (cancelled) return;
        const u = URL.createObjectURL(b);
        revoke = u;
        setUrl(u);
      })
      .catch(() => setUrl(file.dataUrl));
    return () => {
      cancelled = true;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [file]);
  return url;
}

export default function DocumentDetails() {
  const { id } = useParams();
  const { documents, getBus, getDriver, deleteDocument } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const doc = documents.find((d) => d.id === id);
  const blobUrl = useBlobUrl(doc?.file);

  if (!doc) {
    return (
      <>
        <BackLink to="/documents" label="Back to Documents" />
        <div className="card"><EmptyState icon={FileText} title="Document not found" message="It may have been deleted." /></div>
      </>
    );
  }

  const bus = doc.entityType === 'Bus' ? getBus(doc.entityId) : null;
  const driver = doc.entityType === 'Driver' ? getDriver(doc.entityId) : null;
  const isImage = doc.file?.type?.startsWith('image/');

  const remove = () => {
    deleteDocument(doc.id);
    toast(`Document ${doc.id} deleted`);
    navigate('/documents', { replace: true });
  };

  return (
    <>
      <BackLink to="/documents" label="Back to Documents" />
      <div className="detail-hero">
        <span className="hero-icon"><FileText size={30} /></span>
        <div>
          <h1>{DOC_TYPE_LABELS[doc.type] || doc.type}</h1>
          <div className="hero-meta"><span>{doc.id}</span><span>·</span><StatusBadge status={doc.status} /><span>{expiryLabel(doc.expiryDate)}</span></div>
        </div>
        <div className="hero-actions">
          {doc.file && <a className="btn btn-ghost" href={doc.file.dataUrl} download={doc.file.name}><Download size={16} /> Download</a>}
          <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}><Pencil size={16} /> Edit</button>
          <button type="button" className="btn btn-danger-ghost" onClick={() => setConfirm(true)}><Trash2 size={16} /> Delete</button>
        </div>
      </div>

      <div className="grid detail">
        <section className="card">
          <div className="card-head"><h3 className="card-title">Document Information</h3></div>
          <div className="card-body info-grid">
            <InfoItem label="Document ID">{doc.id}</InfoItem>
            <InfoItem label="Document Type">{DOC_TYPE_LABELS[doc.type] || doc.type}</InfoItem>
            <InfoItem label={doc.entityType === 'Bus' ? 'Associated Bus' : 'Associated Driver'}>
              {bus && <Link className="link" to={`/buses/${bus.id}`}>{bus.busNumber}</Link>}
              {driver && <Link className="link" to={`/drivers/${driver.id}`}>{driver.name} ({driver.id})</Link>}
              {!bus && !driver && <span className="cell-sub">Record no longer exists ({doc.entityId})</span>}
            </InfoItem>
            <InfoItem label="Document Number">{doc.docNumber}</InfoItem>
            <InfoItem label="Issued By">{doc.issuedBy}</InfoItem>
            <InfoItem label="Status"><StatusBadge status={doc.status} /></InfoItem>
            <InfoItem label="Issue Date">{formatDate(doc.issueDate)}</InfoItem>
            <InfoItem label="Expiry Date">
              {formatDate(doc.expiryDate)}
              <div className={`cell-sub ${doc.status === 'Expired' ? 'txt-red' : doc.status === 'Expiring Soon' ? 'txt-amber' : ''}`}>{expiryLabel(doc.expiryDate)}</div>
            </InfoItem>
            <div style={{ gridColumn: '1 / -1' }}><InfoItem label="Notes">{doc.notes}</InfoItem></div>
          </div>
        </section>

        <section className="card">
          <div className="card-head"><h3 className="card-title">Document Preview</h3></div>
          <div className="card-body">
            {doc.file ? (
              <>
                <p className="file-chip" style={{ marginBottom: 12 }}><Paperclip size={14} /> {doc.file.name} · {formatBytes(doc.file.size)}</p>
                {isImage ? (
                  <img className="file-img" src={doc.file.dataUrl} alt={`${doc.type} document`} />
                ) : (
                  blobUrl ? <iframe className="file-frame" title="Document preview" src={blobUrl} /> : <p className="cell-sub">Loading preview…</p>
                )}
              </>
            ) : (
              <>
                <div className="notice">
                  <Info size={16} style={{ flex: 'none', marginTop: 2 }} />
                  <span><b>No file has been uploaded</b> for this record. The panel below is a generated demo summary of the record details, not a scan of the document.</span>
                </div>
                <div className="doc-preview" aria-label="Demo preview generated from record data">
                  <div className="watermark">DEMO</div>
                  <div style={{ position: 'relative', fontWeight: 800, color: 'var(--navy-700)' }}>{DOC_TYPE_LABELS[doc.type] || doc.type} – record summary</div>
                  <dl>
                    <dt>Number</dt><dd>{doc.docNumber}</dd>
                    <dt>{doc.entityType === 'Bus' ? 'Bus' : 'Driver'}</dt><dd>{bus ? bus.busNumber : driver ? driver.name : doc.entityId}</dd>
                    <dt>Issued by</dt><dd>{doc.issuedBy || '—'}</dd>
                    <dt>Issued</dt><dd>{formatDate(doc.issueDate)}</dd>
                    <dt>Valid till</dt><dd>{formatDate(doc.expiryDate)}</dd>
                  </dl>
                </div>
                <button type="button" className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => setEditing(true)}><Upload size={16} /> Upload document file</button>
              </>
            )}
          </div>
        </section>
      </div>

      {editing && <DocumentForm doc={doc} onClose={() => setEditing(false)} />}
      {confirm && (
        <ConfirmDialog
          title="Delete document?"
          message={`Delete document ${doc.id} (${doc.type})? This cannot be undone.`}
          onCancel={() => setConfirm(false)}
          onConfirm={remove}
        />
      )}
    </>
  );
}

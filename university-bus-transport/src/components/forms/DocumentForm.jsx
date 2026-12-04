import { useState } from 'react';
import { Save, Paperclip, X } from 'lucide-react';
import Modal from '../Modal.jsx';
import { Field } from '../Field.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../Toast.jsx';
import { BUS_DOC_TYPES, DRIVER_DOC_TYPES, DOC_TYPE_LABELS } from '../../utils/constants.js';
import { formatBytes, todayISO } from '../../utils/helpers.js';

const MAX_BYTES = 1.5 * 1024 * 1024; // keep localStorage usage reasonable for the demo
const ALLOWED = ['application/pdf', 'image/png', 'image/jpeg'];

export default function DocumentForm({ doc, defaults = {}, onClose, onSaved }) {
  const { buses, drivers, addDocument, updateDocument } = useData();
  const toast = useToast();
  const editing = Boolean(doc);

  const [v, setV] = useState(() => {
    if (doc) {
      return {
        entityType: doc.entityType,
        entityId: doc.entityId,
        type: doc.type,
        docNumber: doc.docNumber,
        issuedBy: doc.issuedBy || '',
        issueDate: doc.issueDate,
        expiryDate: doc.expiryDate,
        notes: doc.notes || '',
      };
    }
    const entityType = defaults.entityType || 'Bus';
    return {
      entityType,
      entityId: defaults.entityId || '',
      type: defaults.type || (entityType === 'Bus' ? 'RC' : 'Driving Licence'),
      docNumber: '',
      issuedBy: '',
      issueDate: todayISO(),
      expiryDate: '',
      notes: '',
    };
  });
  const [file, setFile] = useState(doc?.file || null);
  const [errors, setErrors] = useState({});

  const types = v.entityType === 'Bus' ? BUS_DOC_TYPES : DRIVER_DOC_TYPES;

  const set = (k) => (e) => {
    const val = e.target.value;
    setV((s) => {
      const next = { ...s, [k]: val };
      if (k === 'entityType') {
        next.entityId = '';
        next.type = val === 'Bus' ? 'RC' : 'Driving Licence';
      }
      return next;
    });
    setErrors((s) => ({ ...s, [k]: undefined }));
  };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!ALLOWED.includes(f.type)) return setErrors((s) => ({ ...s, file: 'Only PDF, PNG or JPG files are allowed.' }));
    if (f.size > MAX_BYTES) return setErrors((s) => ({ ...s, file: `File is too large (${formatBytes(f.size)}). Maximum is 1.5 MB in this demo.` }));
    const reader = new FileReader();
    reader.onload = () => {
      setFile({ name: f.name, type: f.type, size: f.size, dataUrl: reader.result });
      setErrors((s) => ({ ...s, file: undefined }));
    };
    reader.onerror = () => setErrors((s) => ({ ...s, file: 'Could not read this file.' }));
    reader.readAsDataURL(f);
  };

  const validate = () => {
    const e = {};
    if (!v.entityId) e.entityId = v.entityType === 'Bus' ? 'Select a bus.' : 'Select a driver.';
    if (!v.type) e.type = 'Select a document type.';
    if (!v.docNumber.trim()) e.docNumber = 'Document number is required.';
    if (!v.issueDate) e.issueDate = 'Issue date is required.';
    if (!v.expiryDate) e.expiryDate = 'Expiry date is required.';
    else if (v.issueDate && v.expiryDate <= v.issueDate) e.expiryDate = 'Expiry date must be after the issue date.';
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const er = validate();
    setErrors((s) => ({ ...er, file: s.file }));
    if (Object.keys(er).length) return;
    const values = { ...v, docNumber: v.docNumber.trim(), issuedBy: v.issuedBy.trim(), notes: v.notes.trim(), file };
    if (editing) {
      updateDocument(doc.id, values);
      toast(`Document ${doc.id} updated`);
    } else {
      const id = addDocument(values);
      toast(`Document ${id} added`);
      onSaved?.(id);
    }
    onClose();
  };

  return (
    <Modal
      title={editing ? `Edit Document – ${doc.id}` : 'Add Document'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="doc-form" className="btn btn-primary"><Save size={16} /> {editing ? 'Save Changes' : 'Add Document'}</button>
        </>
      }
    >
      <form id="doc-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Belongs To" required>
            <select value={v.entityType} onChange={set('entityType')} disabled={editing}>
              <option>Bus</option>
              <option>Driver</option>
            </select>
          </Field>
          <Field label={v.entityType === 'Bus' ? 'Bus' : 'Driver'} required error={errors.entityId}>
            <select value={v.entityId} onChange={set('entityId')} disabled={editing}>
              <option value="">— Select —</option>
              {v.entityType === 'Bus'
                ? buses.map((b) => <option key={b.id} value={b.id}>{b.busNumber} – {b.model}</option>)
                : drivers.map((d) => <option key={d.id} value={d.id}>{d.id} – {d.name}</option>)}
            </select>
          </Field>
          <Field label="Document Type" required error={errors.type}>
            <select value={v.type} onChange={set('type')}>
              {types.map((t) => <option key={t} value={t}>{DOC_TYPE_LABELS[t]}</option>)}
            </select>
          </Field>
          <Field label="Document Number" required error={errors.docNumber}>
            <input value={v.docNumber} onChange={set('docNumber')} />
          </Field>
          <Field label="Issue Date" required error={errors.issueDate}>
            <input type="date" value={v.issueDate} onChange={set('issueDate')} />
          </Field>
          <Field label="Expiry Date" required error={errors.expiryDate}>
            <input type="date" value={v.expiryDate} onChange={set('expiryDate')} />
          </Field>
          <Field label="Issued By" full>
            <input value={v.issuedBy} onChange={set('issuedBy')} placeholder="e.g. RTO Dehradun" />
          </Field>
          <Field label="Notes" full>
            <textarea value={v.notes} onChange={set('notes')} />
          </Field>
          <Field label="Document File (optional)" error={errors.file} hint="PDF, PNG or JPG, up to 1.5 MB. Stored only in this browser for the demo." full>
            <input type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={onFile} />
          </Field>
          {file && (
            <div className="field full">
              <span className="file-chip">
                <Paperclip size={14} /> {file.name} · {formatBytes(file.size)}
                <button type="button" className="icon-btn" style={{ width: 24, height: 24 }} aria-label="Remove file" onClick={() => setFile(null)}><X size={13} /></button>
              </span>
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}

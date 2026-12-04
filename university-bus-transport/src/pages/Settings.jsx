import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { PageHeader, InfoItem } from '../components/common.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';

export default function SettingsPage() {
  const { resetData } = useData();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <PageHeader title="Settings" subtitle="Application and demo data" />
      <div className="grid two">
        <section className="card">
          <div className="card-head"><h3 className="card-title">Demo data</h3></div>
          <div className="card-body">
            <p style={{ color: 'var(--text-2)', marginBottom: 14 }}>
              All records are saved in this browser (localStorage). Reset to restore the original sample buses, drivers, routes and documents — useful before a demo.
            </p>
            <button type="button" className="btn btn-danger-ghost" onClick={() => setConfirm(true)}><RotateCcw size={16} /> Reset sample data</button>
          </div>
        </section>
        <section className="card">
          <div className="card-head"><h3 className="card-title">About</h3></div>
          <div className="card-body info-grid">
            <InfoItem label="Frontend">React + Vite</InfoItem>
            <InfoItem label="Storage">Browser localStorage (demo)</InfoItem>
            <InfoItem label="Planned backend">Node.js, Express, MongoDB</InfoItem>
            <InfoItem label="Planned integrations">Google Maps, WhatsApp Business API</InfoItem>
          </div>
        </section>
      </div>
      {confirm && (
        <ConfirmDialog
          title="Reset sample data?"
          confirmLabel="Reset"
          message="All your changes, including uploaded document files, will be replaced by the original sample data."
          onCancel={() => setConfirm(false)}
          onConfirm={() => { resetData(); setConfirm(false); toast('Sample data restored'); }}
        />
      )}
    </>
  );
}

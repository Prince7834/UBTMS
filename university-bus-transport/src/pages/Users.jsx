import { Users as UsersIcon } from 'lucide-react';
import { PageHeader } from '../components/common.jsx';

const PLANNED = [
  ['Admin accounts', 'Create and manage transport officers with secure login (JWT + hashed passwords).'],
  ['Role permissions', 'Separate access for Admin, Transport Officer and read-only Staff.'],
  ['Student and staff contacts', 'Contact lists used for WhatsApp route and delay notifications.'],
];

export default function Users() {
  return (
    <>
      <PageHeader title="Users" subtitle="User and role management" />
      <section className="card">
        <div className="empty">
          <UsersIcon size={42} />
          <h4>Coming soon</h4>
          <p>This module is not part of the current review build.</p>
        </div>
        <div className="card-body">
          <h3 className="card-title" style={{ marginBottom: 10 }}>Planned</h3>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8 }}>
            {PLANNED.map(([t, d]) => <li key={t}><b>{t}</b> – <span style={{ color: 'var(--text-2)' }}>{d}</span></li>)}
          </ul>
        </div>
      </section>
    </>
  );
}

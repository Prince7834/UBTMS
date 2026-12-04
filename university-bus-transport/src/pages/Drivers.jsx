import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, UserRound, UserCheck, BadgeCheck, Moon, Users } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { PageHeader, SearchBox, RowActions, EmptyState, StatCard, Avatar } from '../components/common.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DriverForm from '../components/forms/DriverForm.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { DUTY_STATUSES, EMPLOYMENT_STATUSES } from '../utils/constants.js';
import { docStatus, expiryLabel, formatDate } from '../utils/helpers.js';

export default function Drivers() {
  const { drivers, stats, busOfDriver, getRoute, deleteDriver } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [duty, setDuty] = useState('All');
  const [empStatus, setEmpStatus] = useState('All');
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return drivers.filter(
      (d) =>
        (duty === 'All' || d.duty === duty) &&
        (empStatus === 'All' || d.status === empStatus) &&
        (!s || d.name.toLowerCase().includes(s) || d.id.toLowerCase().includes(s) || d.phone.includes(s) || d.licenceNo.toLowerCase().includes(s))
    );
  }, [drivers, q, duty, empStatus]);

  const confirmDelete = () => {
    deleteDriver(toDelete.id);
    toast(`Driver ${toDelete.name} deleted`);
    setToDelete(null);
  };

  return (
    <>
      <PageHeader
        title="Drivers"
        subtitle="Manage driver records, licences and duty status"
        actions={<button type="button" className="btn btn-primary" onClick={() => setForm('new')}><Plus size={17} /> Add New Driver</button>}
      />

      <section className="stat-grid four">
        <StatCard icon={Users} tone="blue" label="Total Drivers" value={stats.totalDrivers} onClick={() => { setDuty('All'); setEmpStatus('All'); }} active={duty === 'All' && empStatus === 'All'} />
        <StatCard icon={BadgeCheck} tone="green" label="Active Drivers" value={stats.activeDrivers} onClick={() => { setDuty('All'); setEmpStatus('Active'); }} active={empStatus === 'Active' && duty === 'All'} />
        <StatCard icon={UserCheck} tone="purple" label="Drivers On Duty" value={stats.driversOnDuty} onClick={() => { setDuty('On Duty'); setEmpStatus('All'); }} active={duty === 'On Duty'} />
        <StatCard icon={Moon} tone="gray" label="Drivers Off Duty" value={stats.driversOffDuty} onClick={() => { setDuty('Off Duty'); setEmpStatus('All'); }} active={duty === 'Off Duty'} />
      </section>

      <section className="card">
        <div className="toolbar">
          <SearchBox value={q} onChange={setQ} placeholder="Search by name, ID, phone or licence" />
          <select value={duty} onChange={(e) => setDuty(e.target.value)} aria-label="Filter by duty status">
            <option value="All">All duty status</option>
            {DUTY_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={empStatus} onChange={(e) => setEmpStatus(e.target.value)} aria-label="Filter by employment status">
            <option value="All">All employment</option>
            {EMPLOYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="spacer" />
          <span className="result-count">{rows.length} of {drivers.length} drivers</span>
        </div>
        <div className="table-wrap">
          {rows.length === 0 ? (
            <EmptyState icon={UserRound} title="No drivers found" message="Try a different search or filter." />
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Driver ID</th><th>Full Name</th><th>Contact</th><th>Licence No.</th><th>Licence Expiry</th>
                  <th>Bus</th><th>Route</th><th>Joined</th><th>Duty</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => {
                  const bus = busOfDriver(d.id);
                  const route = bus ? getRoute(bus.routeId) : null;
                  const lic = docStatus(d.licenceExpiry);
                  return (
                    <tr key={d.id} className="clickable" onClick={() => navigate(`/drivers/${d.id}`)}>
                      <td className="cell-strong nowrap">{d.id}</td>
                      <td>
                        <div className="cell-person">
                          <Avatar name={d.name} size={32} />
                          <div>
                            <div style={{ fontWeight: 600 }} className="nowrap">{d.name}</div>
                            {d.status === 'Inactive' && <div className="cell-sub">Inactive</div>}
                          </div>
                        </div>
                      </td>
                      <td className="nowrap">{d.phone}</td>
                      <td className="nowrap">{d.licenceNo}</td>
                      <td className="nowrap">
                        {formatDate(d.licenceExpiry)}
                        {lic !== 'Valid' && <div className={`cell-sub ${lic === 'Expired' ? 'txt-red' : 'txt-amber'}`} style={{ fontWeight: 600 }}>{expiryLabel(d.licenceExpiry)}</div>}
                      </td>
                      <td className="nowrap">{bus?.busNumber || <span className="cell-sub">Unassigned</span>}</td>
                      <td className="nowrap">{route ? route.name.split(' – ')[0] : <span className="cell-sub">—</span>}</td>
                      <td className="nowrap">{formatDate(d.joiningDate)}</td>
                      <td><StatusBadge status={d.duty} /></td>
                      <td><RowActions what={`driver ${d.name}`} onView={() => navigate(`/drivers/${d.id}`)} onEdit={() => setForm(d)} onDelete={() => setToDelete(d)} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {form && <DriverForm driver={form === 'new' ? null : form} onClose={() => setForm(null)} />}
      {toDelete && (
        <ConfirmDialog
          title="Delete driver?"
          message={`Delete ${toDelete.name} (${toDelete.id})? Their bus becomes unassigned and their licence record is removed. This cannot be undone.`}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}

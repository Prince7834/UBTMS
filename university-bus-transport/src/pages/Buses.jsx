import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Bus } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { PageHeader, SearchBox, RowActions, EmptyState } from '../components/common.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import BusForm from '../components/forms/BusForm.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { BUS_STATUSES } from '../utils/constants.js';
import { docStatus, formatDate, expiryLabel } from '../utils/helpers.js';

export default function Buses() {
  const { buses, getDriver, getRoute, deleteBus } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [form, setForm] = useState(null); // null | 'new' | bus
  const [toDelete, setToDelete] = useState(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return buses.filter(
      (b) =>
        (status === 'All' || b.status === status) &&
        (!s || b.busNumber.toLowerCase().includes(s) || b.registrationNumber.toLowerCase().includes(s) || b.model.toLowerCase().includes(s))
    );
  }, [buses, q, status]);

  const confirmDelete = () => {
    deleteBus(toDelete.id);
    toast(`Bus ${toDelete.busNumber} deleted`);
    setToDelete(null);
  };

  return (
    <>
      <PageHeader
        title="Buses"
        subtitle={`${buses.length} buses registered in the university fleet`}
        actions={<button type="button" className="btn btn-primary" onClick={() => setForm('new')}><Plus size={17} /> Add New Bus</button>}
      />

      <section className="card">
        <div className="toolbar">
          <SearchBox value={q} onChange={setQ} placeholder="Search by bus number, registration or model" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="All">All statuses</option>
            {BUS_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="spacer" />
          <span className="result-count">{rows.length} of {buses.length} buses</span>
        </div>
        <div className="table-wrap">
          {rows.length === 0 ? (
            <EmptyState icon={Bus} title="No buses found" message="Try a different search or filter, or add a new bus." />
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Bus Number</th><th>Registration No.</th><th>Model</th><th>Capacity</th><th>Driver</th><th>Route</th>
                  <th>Status</th><th>Registered</th><th>Insurance Expiry</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => {
                  const driver = getDriver(b.driverId);
                  const route = getRoute(b.routeId);
                  const ins = docStatus(b.insuranceExpiry);
                  return (
                    <tr key={b.id} className="clickable" onClick={() => navigate(`/buses/${b.id}`)}>
                      <td className="cell-strong nowrap">{b.busNumber}</td>
                      <td className="nowrap">{b.registrationNumber}</td>
                      <td>{b.model}</td>
                      <td>{b.capacity} seats</td>
                      <td className="nowrap">{driver ? driver.name : <span className="cell-sub">Unassigned</span>}</td>
                      <td className="nowrap">{route ? route.name.split(' – ')[0] : <span className="cell-sub">Unassigned</span>}</td>
                      <td><StatusBadge status={b.status} /></td>
                      <td className="nowrap">{formatDate(b.registrationDate)}</td>
                      <td className="nowrap">
                        {formatDate(b.insuranceExpiry)}
                        {ins !== 'Valid' && <div className={`cell-sub ${ins === 'Expired' ? 'txt-red' : 'txt-amber'}`} style={{ fontWeight: 600 }}>{expiryLabel(b.insuranceExpiry)}</div>}
                      </td>
                      <td>
                        <RowActions what={`bus ${b.busNumber}`} onView={() => navigate(`/buses/${b.id}`)} onEdit={() => setForm(b)} onDelete={() => setToDelete(b)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {form && <BusForm bus={form === 'new' ? null : form} onClose={() => setForm(null)} />}
      {toDelete && (
        <ConfirmDialog
          title="Delete bus?"
          message={`Delete bus ${toDelete.busNumber}? Its documents will be removed too, and its driver and route become unassigned. This cannot be undone.`}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}

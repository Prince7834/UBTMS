import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Route as RouteIcon } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { PageHeader, SearchBox, RowActions, EmptyState } from '../components/common.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import RouteForm from '../components/forms/RouteForm.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { ROUTE_STATUSES } from '../utils/constants.js';
import { formatTime } from '../utils/helpers.js';

export default function RoutesPage() {
  const { routes, busOfRoute, getDriver, deleteRoute } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return routes.filter(
      (r) =>
        (status === 'All' || r.status === status) &&
        (!s || [r.id, r.name, r.start, r.destination, ...r.stops].some((x) => x.toLowerCase().includes(s)))
    );
  }, [routes, q, status]);

  const confirmDelete = () => {
    deleteRoute(toDelete.id);
    toast(`${toDelete.name} deleted`);
    setToDelete(null);
  };

  return (
    <>
      <PageHeader
        title="Routes"
        subtitle={`${routes.length} routes · ${routes.filter((r) => r.status === 'Active').length} active`}
        actions={<button type="button" className="btn btn-primary" onClick={() => setForm('new')}><Plus size={17} /> Add New Route</button>}
      />
      <section className="card">
        <div className="toolbar">
          <SearchBox value={q} onChange={setQ} placeholder="Search by route, place or stop" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="All">All statuses</option>
            {ROUTE_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="spacer" />
          <span className="result-count">{rows.length} of {routes.length} routes</span>
        </div>
        <div className="table-wrap">
          {rows.length === 0 ? (
            <EmptyState icon={RouteIcon} title="No routes found" message="Try a different search or filter." />
          ) : (
            <table>
              <thead>
                <tr><th>Route ID</th><th>Route Name</th><th>Start</th><th>Destination</th><th>Stops</th><th>Bus</th><th>Driver</th><th>Departure</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const bus = busOfRoute(r.id);
                  const driver = bus ? getDriver(bus.driverId) : null;
                  return (
                    <tr key={r.id} className="clickable" onClick={() => navigate(`/routes/${r.id}`)}>
                      <td className="cell-strong nowrap">{r.id}</td>
                      <td className="nowrap" style={{ fontWeight: 600 }}>{r.name}</td>
                      <td className="nowrap">{r.start}</td>
                      <td className="nowrap">{r.destination}</td>
                      <td><div className="truncate" title={r.stops.join(', ')}>{r.stops.length ? r.stops.join(', ') : '—'}</div></td>
                      <td className="nowrap">{bus?.busNumber || <span className="cell-sub">Unassigned</span>}</td>
                      <td className="nowrap">{driver?.name || <span className="cell-sub">—</span>}</td>
                      <td className="nowrap">{formatTime(r.departureTime)}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td><RowActions what={`route ${r.name}`} onView={() => navigate(`/routes/${r.id}`)} onEdit={() => setForm(r)} onDelete={() => setToDelete(r)} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {form && <RouteForm route={form === 'new' ? null : form} onClose={() => setForm(null)} />}
      {toDelete && (
        <ConfirmDialog
          title="Delete route?"
          message={`Delete ${toDelete.name}? The assigned bus becomes unassigned. This cannot be undone.`}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}

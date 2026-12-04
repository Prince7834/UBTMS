import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Route as RouteIcon, Pencil, Trash2, Bus, UserRound } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { BackLink, EmptyState, InfoItem, Avatar } from '../components/common.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import RouteForm from '../components/forms/RouteForm.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { formatTime } from '../utils/helpers.js';

export default function RouteDetails() {
  const { id } = useParams();
  const { getRoute, busOfRoute, getDriver, deleteRoute } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const route = getRoute(id);
  if (!route) {
    return (
      <>
        <BackLink to="/routes" label="Back to Routes" />
        <div className="card"><EmptyState icon={RouteIcon} title="Route not found" message="It may have been deleted." /></div>
      </>
    );
  }

  const bus = busOfRoute(route.id);
  const driver = bus ? getDriver(bus.driverId) : null;
  const points = [route.start, ...route.stops, route.destination];

  const remove = () => {
    deleteRoute(route.id);
    toast(`${route.name} deleted`);
    navigate('/routes', { replace: true });
  };

  return (
    <>
      <BackLink to="/routes" label="Back to Routes" />
      <div className="detail-hero">
        <span className="hero-icon"><RouteIcon size={30} /></span>
        <div>
          <h1>{route.name}</h1>
          <div className="hero-meta"><span>{route.id}</span><span>·</span><StatusBadge status={route.status} /><span>Departs {formatTime(route.departureTime)}</span></div>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}><Pencil size={16} /> Edit Route</button>
          <button type="button" className="btn btn-danger-ghost" onClick={() => setConfirm(true)}><Trash2 size={16} /> Delete</button>
        </div>
      </div>

      <div className="grid detail">
        <div className="stack">
          <section className="card">
            <div className="card-head"><h3 className="card-title">Route Information</h3></div>
            <div className="card-body info-grid">
              <InfoItem label="Route ID">{route.id}</InfoItem>
              <InfoItem label="Route Name">{route.name}</InfoItem>
              <InfoItem label="Starting Point">{route.start}</InfoItem>
              <InfoItem label="Destination">{route.destination}</InfoItem>
              <InfoItem label="Departure Time">{formatTime(route.departureTime)}</InfoItem>
              <InfoItem label="Route Status"><StatusBadge status={route.status} /></InfoItem>
            </div>
          </section>
          <section className="card">
            <div className="card-head"><h3 className="card-title">Stops ({route.stops.length})</h3></div>
            <div className="card-body">
              <ul className="timeline">
                {points.map((p, i) => (
                  <li key={`${p}-${i}`} className={i === 0 || i === points.length - 1 ? 'end' : ''}>
                    <div className="t-title">{p}</div>
                    <div className="cell-sub">{i === 0 ? 'Starting point' : i === points.length - 1 ? 'Destination' : `Stop ${i}`}</div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card-head"><h3 className="card-title">Assigned Bus</h3></div>
            <div className="card-body">
              {bus ? (
                <>
                  <Link className="link" to={`/buses/${bus.id}`}>{bus.busNumber}</Link>
                  <p className="cell-sub">{bus.model} · {bus.capacity} seats</p>
                  <div style={{ marginTop: 10 }}><StatusBadge status={bus.status} /></div>
                </>
              ) : (
                <EmptyState icon={Bus} title="No bus assigned" message="Use Edit Route to assign a bus." />
              )}
            </div>
          </section>
          <section className="card">
            <div className="card-head"><h3 className="card-title">Assigned Driver</h3></div>
            <div className="card-body">
              {driver ? (
                <div className="mini-card">
                  <Avatar name={driver.name} size={44} />
                  <div><Link className="link" to={`/drivers/${driver.id}`}>{driver.name}</Link><div className="cell-sub">{driver.phone}</div></div>
                  <span style={{ marginLeft: 'auto' }}><StatusBadge status={driver.duty} /></span>
                </div>
              ) : (
                <EmptyState icon={UserRound} title="No driver" message={bus ? 'The assigned bus has no driver.' : 'Assign a bus first.'} />
              )}
            </div>
          </section>
        </div>
      </div>

      {editing && <RouteForm route={route} onClose={() => setEditing(false)} />}
      {confirm && <ConfirmDialog title="Delete route?" message={`Delete ${route.name}? This cannot be undone.`} onCancel={() => setConfirm(false)} onConfirm={remove} />}
    </>
  );
}

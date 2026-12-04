import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Bus, Pencil, Trash2, Plus, Phone, MapPin, Clock, UserRound } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { BackLink, EmptyState, InfoItem, Avatar } from '../components/common.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import BusForm from '../components/forms/BusForm.jsx';
import DocumentForm from '../components/forms/DocumentForm.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { docStatus, expiryLabel, formatDate, formatTime } from '../utils/helpers.js';

export default function BusDetails() {
  const { id } = useParams();
  const { getBus, getDriver, getRoute, documents, deleteBus } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [addingDoc, setAddingDoc] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const bus = getBus(id);
  if (!bus) {
    return (
      <>
        <BackLink to="/buses" label="Back to Buses" />
        <div className="card"><EmptyState icon={Bus} title="Bus not found" message="It may have been deleted." /></div>
      </>
    );
  }

  const driver = getDriver(bus.driverId);
  const route = getRoute(bus.routeId);
  const docs = documents.filter((d) => d.entityType === 'Bus' && d.entityId === bus.id);
  const ins = docStatus(bus.insuranceExpiry);

  const remove = () => {
    deleteBus(bus.id);
    toast(`Bus ${bus.busNumber} deleted`);
    navigate('/buses', { replace: true });
  };

  return (
    <>
      <BackLink to="/buses" label="Back to Buses" />
      <div className="detail-hero">
        <span className="hero-icon"><Bus size={30} /></span>
        <div>
          <h1>{bus.busNumber}</h1>
          <div className="hero-meta"><StatusBadge status={bus.status} /><span>{bus.model}</span><span>·</span><span>{bus.capacity} seats</span></div>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}><Pencil size={16} /> Edit Bus</button>
          <button type="button" className="btn btn-danger-ghost" onClick={() => setConfirm(true)}><Trash2 size={16} /> Delete</button>
        </div>
      </div>

      <div className="grid detail">
        <div className="stack">
          <section className="card">
            <div className="card-head"><h3 className="card-title">Bus Information</h3></div>
            <div className="card-body info-grid">
              <InfoItem label="Bus Number">{bus.busNumber}</InfoItem>
              <InfoItem label="Registration Number">{bus.registrationNumber}</InfoItem>
              <InfoItem label="Bus Model">{bus.model}</InfoItem>
              <InfoItem label="Seating Capacity">{bus.capacity} seats</InfoItem>
              <InfoItem label="Bus Status"><StatusBadge status={bus.status} /></InfoItem>
              <InfoItem label="Registration Date">{formatDate(bus.registrationDate)}</InfoItem>
              <InfoItem label="Insurance Expiry">
                {formatDate(bus.insuranceExpiry)} <StatusBadge status={ins} />
                <div className="cell-sub">{expiryLabel(bus.insuranceExpiry)}</div>
              </InfoItem>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <h3 className="card-title">Documents ({docs.length})</h3>
              <button type="button" className="btn btn-ghost" onClick={() => setAddingDoc(true)}><Plus size={15} /> Add Document</button>
            </div>
            <div className="card-body flush table-wrap">
              {docs.length === 0 ? (
                <EmptyState title="No documents" message="No documents are registered for this bus yet." />
              ) : (
                <table>
                  <thead><tr><th>ID</th><th>Type</th><th>Number</th><th>Expiry</th><th>Status</th></tr></thead>
                  <tbody>
                    {docs.map((d) => (
                      <tr key={d.id} className="clickable" onClick={() => navigate(`/documents/${d.id}`)}>
                        <td className="cell-strong">{d.id}</td>
                        <td>{d.type}</td>
                        <td className="nowrap">{d.docNumber}</td>
                        <td className="nowrap">{formatDate(d.expiryDate)}</td>
                        <td><StatusBadge status={d.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card-head"><h3 className="card-title">Assigned Driver</h3></div>
            <div className="card-body">
              {driver ? (
                <>
                  <div className="mini-card">
                    <Avatar name={driver.name} size={46} />
                    <div>
                      <Link className="link" to={`/drivers/${driver.id}`}>{driver.name}</Link>
                      <div className="cell-sub">{driver.id}</div>
                    </div>
                    <span style={{ marginLeft: 'auto' }}><StatusBadge status={driver.duty} /></span>
                  </div>
                  <p className="cell-sub" style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={14} /> {driver.phone}</p>
                  <p className="cell-sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><UserRound size={14} /> Licence {driver.licenceNo}</p>
                </>
              ) : (
                <EmptyState icon={UserRound} title="No driver assigned" message="Use Edit Bus to assign a driver." />
              )}
            </div>
          </section>

          <section className="card">
            <div className="card-head"><h3 className="card-title">Assigned Route</h3></div>
            <div className="card-body">
              {route ? (
                <>
                  <Link className="link" to={`/routes/${route.id}`}>{route.name}</Link>
                  <p className="cell-sub" style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> {route.start} → {route.destination}</p>
                  {route.stops.length > 0 && <p className="cell-sub">Via {route.stops.join(', ')}</p>}
                  <p className="cell-sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={14} /> Departs {formatTime(route.departureTime)}</p>
                  <div style={{ marginTop: 10 }}><StatusBadge status={route.status} /></div>
                </>
              ) : (
                <EmptyState icon={MapPin} title="No route assigned" message="Use Edit Bus to assign a route." />
              )}
            </div>
          </section>
        </div>
      </div>

      {editing && <BusForm bus={bus} onClose={() => setEditing(false)} />}
      {addingDoc && <DocumentForm defaults={{ entityType: 'Bus', entityId: bus.id }} onClose={() => setAddingDoc(false)} />}
      {confirm && (
        <ConfirmDialog
          title="Delete bus?"
          message={`Delete bus ${bus.busNumber} and its ${docs.length} document record(s)? This cannot be undone.`}
          onCancel={() => setConfirm(false)}
          onConfirm={remove}
        />
      )}
    </>
  );
}

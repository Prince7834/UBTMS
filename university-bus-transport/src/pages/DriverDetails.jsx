import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2, UserRound, Phone, Bus, MapPin, Plus } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { BackLink, EmptyState, InfoItem, Avatar } from '../components/common.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DriverForm from '../components/forms/DriverForm.jsx';
import DocumentForm from '../components/forms/DocumentForm.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { docStatus, expiryLabel, formatDate, formatTime, serviceLength } from '../utils/helpers.js';

export default function DriverDetails() {
  const { id } = useParams();
  const { getDriver, busOfDriver, getRoute, documents, deleteDriver } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [addingDoc, setAddingDoc] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const driver = getDriver(id);
  if (!driver) {
    return (
      <>
        <BackLink to="/drivers" label="Back to Drivers" />
        <div className="card"><EmptyState icon={UserRound} title="Driver not found" message="They may have been removed." /></div>
      </>
    );
  }

  const bus = busOfDriver(driver.id);
  const route = bus ? getRoute(bus.routeId) : null;
  const docs = documents.filter((d) => d.entityType === 'Driver' && d.entityId === driver.id);
  const lic = docStatus(driver.licenceExpiry);

  const remove = () => {
    deleteDriver(driver.id);
    toast(`Driver ${driver.name} deleted`);
    navigate('/drivers', { replace: true });
  };

  return (
    <>
      <BackLink to="/drivers" label="Back to Drivers" />
      <div className="detail-hero">
        <Avatar name={driver.name} size={58} />
        <div>
          <h1>{driver.name}</h1>
          <div className="hero-meta">
            <span>{driver.id}</span><span>·</span><StatusBadge status={driver.duty} />
            {driver.status === 'Inactive' && <StatusBadge status="Inactive" />}
          </div>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}><Pencil size={16} /> Edit Driver</button>
          <button type="button" className="btn btn-danger-ghost" onClick={() => setConfirm(true)}><Trash2 size={16} /> Delete</button>
        </div>
      </div>

      <div className="grid detail">
        <div className="stack">
          <section className="card">
            <div className="card-head"><h3 className="card-title">Driver Information</h3></div>
            <div className="card-body info-grid">
              <InfoItem label="Driver ID">{driver.id}</InfoItem>
              <InfoItem label="Full Name">{driver.name}</InfoItem>
              <InfoItem label="Contact Number"><span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Phone size={14} /> {driver.phone}</span></InfoItem>
              <InfoItem label="Employment Status"><StatusBadge status={driver.status} /></InfoItem>
              <InfoItem label="Driving Licence Number">{driver.licenceNo}</InfoItem>
              <InfoItem label="Licence Expiry">
                {formatDate(driver.licenceExpiry)} <StatusBadge status={lic} />
                <div className="cell-sub">{expiryLabel(driver.licenceExpiry)}</div>
              </InfoItem>
              <InfoItem label="Joining Date">{formatDate(driver.joiningDate)}</InfoItem>
              <InfoItem label="Length of Service">{serviceLength(driver.joiningDate)}</InfoItem>
              <InfoItem label="Duty Status"><StatusBadge status={driver.duty} /></InfoItem>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <h3 className="card-title">Documents ({docs.length})</h3>
              <button type="button" className="btn btn-ghost" onClick={() => setAddingDoc(true)}><Plus size={15} /> Add Document</button>
            </div>
            <div className="card-body flush table-wrap">
              {docs.length === 0 ? (
                <EmptyState title="No documents" message="No licence record has been added for this driver." />
              ) : (
                <table>
                  <thead><tr><th>ID</th><th>Type</th><th>Number</th><th>Expiry</th><th>Status</th></tr></thead>
                  <tbody>
                    {docs.map((d) => (
                      <tr key={d.id} className="clickable" onClick={() => navigate(`/documents/${d.id}`)}>
                        <td className="cell-strong">{d.id}</td><td>{d.type}</td><td className="nowrap">{d.docNumber}</td>
                        <td className="nowrap">{formatDate(d.expiryDate)}</td><td><StatusBadge status={d.status} /></td>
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
            <div className="card-head"><h3 className="card-title">Assigned Bus</h3></div>
            <div className="card-body">
              {bus ? (
                <>
                  <Link className="link" to={`/buses/${bus.id}`}>{bus.busNumber}</Link>
                  <p className="cell-sub">{bus.model} · {bus.capacity} seats</p>
                  <div style={{ marginTop: 10 }}><StatusBadge status={bus.status} /></div>
                </>
              ) : (
                <EmptyState icon={Bus} title="No bus assigned" message="Use Edit Driver to assign a bus." />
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
                  <p className="cell-sub">Departs {formatTime(route.departureTime)}</p>
                </>
              ) : (
                <EmptyState icon={MapPin} title="No route" message={bus ? 'The assigned bus has no route.' : 'Assign a bus with a route first.'} />
              )}
            </div>
          </section>
        </div>
      </div>

      {editing && <DriverForm driver={driver} onClose={() => setEditing(false)} />}
      {addingDoc && <DocumentForm defaults={{ entityType: 'Driver', entityId: driver.id, type: 'Driving Licence' }} onClose={() => setAddingDoc(false)} />}
      {confirm && (
        <ConfirmDialog
          title="Delete driver?"
          message={`Delete ${driver.name} (${driver.id})? This cannot be undone.`}
          onCancel={() => setConfirm(false)}
          onConfirm={remove}
        />
      )}
    </>
  );
}

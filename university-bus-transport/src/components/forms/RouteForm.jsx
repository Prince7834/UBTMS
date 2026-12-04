import { useState } from 'react';
import { Save } from 'lucide-react';
import Modal from '../Modal.jsx';
import { Field } from '../Field.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../Toast.jsx';
import { ROUTE_STATUSES } from '../../utils/constants.js';

export default function RouteForm({ route, onClose, onSaved }) {
  const { buses, routes, getRoute, busOfRoute, addRoute, updateRoute } = useData();
  const toast = useToast();
  const editing = Boolean(route);

  const [v, setV] = useState(() =>
    route
      ? {
          name: route.name,
          start: route.start,
          destination: route.destination,
          stops: route.stops.join(', '),
          departureTime: route.departureTime,
          status: route.status,
          busId: busOfRoute(route.id)?.id || '',
        }
      : { name: '', start: 'University Main Gate', destination: '', stops: '', departureTime: '08:00', status: 'Active', busId: '' }
  );
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => {
    setV((s) => ({ ...s, [k]: e.target.value }));
    setErrors((s) => ({ ...s, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!v.name.trim()) e.name = 'Route name is required.';
    else if (routes.some((r) => r.id !== route?.id && r.name.toLowerCase() === v.name.trim().toLowerCase())) e.name = 'A route with this name already exists.';
    if (!v.start.trim()) e.start = 'Starting point is required.';
    if (!v.destination.trim()) e.destination = 'Destination is required.';
    else if (v.start.trim().toLowerCase() === v.destination.trim().toLowerCase()) e.destination = 'Destination must differ from the starting point.';
    if (!v.departureTime) e.departureTime = 'Departure time is required.';
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;
    const values = {
      name: v.name.trim(),
      start: v.start.trim(),
      destination: v.destination.trim(),
      stops: v.stops.split(',').map((s) => s.trim()).filter(Boolean),
      departureTime: v.departureTime,
      status: v.status,
    };
    if (editing) {
      updateRoute(route.id, values, v.busId);
      toast(`${values.name} updated`);
    } else {
      const id = addRoute(values, v.busId);
      toast(`${values.name} added`);
      onSaved?.(id);
    }
    onClose();
  };

  return (
    <Modal
      title={editing ? `Edit Route – ${route.id}` : 'Add New Route'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="route-form" className="btn btn-primary"><Save size={16} /> {editing ? 'Save Changes' : 'Add Route'}</button>
        </>
      }
    >
      <form id="route-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Route Name" required error={errors.name} full>
            <input value={v.name} onChange={set('name')} placeholder="Route 9 – Clement Town" />
          </Field>
          <Field label="Starting Point" required error={errors.start}>
            <input value={v.start} onChange={set('start')} />
          </Field>
          <Field label="Destination" required error={errors.destination}>
            <input value={v.destination} onChange={set('destination')} />
          </Field>
          <Field label="Stops" hint="Comma-separated, in order. e.g. Library, City Center" full>
            <input value={v.stops} onChange={set('stops')} />
          </Field>
          <Field label="Departure Time" required error={errors.departureTime}>
            <input type="time" value={v.departureTime} onChange={set('departureTime')} />
          </Field>
          <Field label="Route Status" required>
            <select value={v.status} onChange={set('status')}>
              {ROUTE_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Assigned Bus" hint="The driver comes from the bus. A bus on another route is moved here." full>
            <select value={v.busId} onChange={set('busId')}>
              <option value="">— Unassigned —</option>
              {buses.map((b) => {
                const other = b.routeId && b.routeId !== route?.id ? getRoute(b.routeId) : null;
                return <option key={b.id} value={b.id}>{b.busNumber} – {b.model}{other ? ` (now ${other.name.split(' – ')[0]})` : ''}</option>;
              })}
            </select>
          </Field>
        </div>
      </form>
    </Modal>
  );
}

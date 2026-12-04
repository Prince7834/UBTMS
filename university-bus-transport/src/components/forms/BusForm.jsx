import { useState } from 'react';
import { Save } from 'lucide-react';
import Modal from '../Modal.jsx';
import { Field } from '../Field.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../Toast.jsx';
import { BUS_STATUSES } from '../../utils/constants.js';
import { todayISO } from '../../utils/helpers.js';

const BUS_NO = /^[A-Z]{2}\d{2}[A-Z]{1,3}\d{4}$/;

export default function BusForm({ bus, onClose, onSaved }) {
  const { buses, drivers, routes, getDriver, addBus, updateBus } = useData();
  const toast = useToast();
  const editing = Boolean(bus);

  const [v, setV] = useState(() =>
    bus
      ? {
          busNumber: bus.busNumber,
          registrationNumber: bus.registrationNumber,
          model: bus.model,
          capacity: String(bus.capacity),
          driverId: bus.driverId || '',
          routeId: bus.routeId || '',
          status: bus.status,
          registrationDate: bus.registrationDate,
          insuranceExpiry: bus.insuranceExpiry,
        }
      : {
          busNumber: '',
          registrationNumber: '',
          model: '',
          capacity: '',
          driverId: '',
          routeId: '',
          status: 'Active',
          registrationDate: todayISO(),
          insuranceExpiry: '',
        }
  );
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => {
    let val = e.target.value;
    if (k === 'busNumber') val = val.toUpperCase().replace(/\s/g, '');
    setV((s) => ({ ...s, [k]: val }));
    setErrors((s) => ({ ...s, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    const others = buses.filter((b) => b.id !== bus?.id);
    if (!v.busNumber) e.busNumber = 'Bus number is required.';
    else if (!BUS_NO.test(v.busNumber)) e.busNumber = 'Use the format UK07PA1234.';
    else if (others.some((b) => b.busNumber === v.busNumber)) e.busNumber = 'This bus number is already registered.';
    if (!v.registrationNumber.trim()) e.registrationNumber = 'Registration number is required.';
    else if (others.some((b) => b.registrationNumber.toLowerCase() === v.registrationNumber.trim().toLowerCase()))
      e.registrationNumber = 'This registration number already exists.';
    if (!v.model.trim()) e.model = 'Bus model is required.';
    const cap = Number(v.capacity);
    if (!v.capacity) e.capacity = 'Seating capacity is required.';
    else if (!Number.isInteger(cap) || cap < 10 || cap > 100) e.capacity = 'Enter a whole number between 10 and 100.';
    if (!v.registrationDate) e.registrationDate = 'Registration date is required.';
    else if (v.registrationDate > todayISO()) e.registrationDate = 'Registration date cannot be in the future.';
    if (!v.insuranceExpiry) e.insuranceExpiry = 'Insurance expiry date is required.';
    else if (v.registrationDate && v.insuranceExpiry < v.registrationDate) e.insuranceExpiry = 'Insurance expiry cannot be before the registration date.';
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;
    const values = {
      ...v,
      busNumber: v.busNumber.trim(),
      registrationNumber: v.registrationNumber.trim(),
      model: v.model.trim(),
      capacity: Number(v.capacity),
    };
    if (editing) {
      updateBus(bus.id, values);
      toast(`Bus ${values.busNumber} updated`);
    } else {
      const id = addBus(values);
      toast(`Bus ${values.busNumber} added`);
      onSaved?.(id);
    }
    onClose();
  };

  const assignedTo = (driverId) => buses.find((b) => b.driverId === driverId && b.id !== bus?.id);
  const routeTaken = (routeId) => buses.find((b) => b.routeId === routeId && b.id !== bus?.id);

  return (
    <Modal
      title={editing ? `Edit Bus – ${bus.busNumber}` : 'Add New Bus'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="bus-form" className="btn btn-primary"><Save size={16} /> {editing ? 'Save Changes' : 'Add Bus'}</button>
        </>
      }
    >
      <form id="bus-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Bus Number" required error={errors.busNumber} hint="e.g. UK07PA1234">
            <input value={v.busNumber} onChange={set('busNumber')} maxLength={12} />
          </Field>
          <Field label="Registration Number" required error={errors.registrationNumber}>
            <input value={v.registrationNumber} onChange={set('registrationNumber')} placeholder="DBUU-REG-2026-015" />
          </Field>
          <Field label="Bus Model" required error={errors.model}>
            <input value={v.model} onChange={set('model')} placeholder="Tata Starbus" />
          </Field>
          <Field label="Seating Capacity" required error={errors.capacity}>
            <input type="number" min="10" max="100" value={v.capacity} onChange={set('capacity')} />
          </Field>
          <Field label="Assigned Driver" hint="Choosing a driver who is on another bus moves them to this bus.">
            <select value={v.driverId} onChange={set('driverId')}>
              <option value="">— Unassigned —</option>
              {drivers
                .filter((d) => d.status === 'Active' || d.id === v.driverId)
                .map((d) => {
                  const other = assignedTo(d.id);
                  return (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.id}){other ? ` – now on ${other.busNumber}` : ''}
                    </option>
                  );
                })}
            </select>
          </Field>
          <Field label="Assigned Route" hint="Choosing a route that has another bus moves it to this bus.">
            <select value={v.routeId} onChange={set('routeId')}>
              <option value="">— Unassigned —</option>
              {routes.map((r) => {
                const other = routeTaken(r.id);
                return (
                  <option key={r.id} value={r.id}>
                    {r.name}{other ? ` – now on ${other.busNumber}` : ''}
                  </option>
                );
              })}
            </select>
          </Field>
          <Field label="Bus Status" required>
            <select value={v.status} onChange={set('status')}>
              {BUS_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Registration Date" required error={errors.registrationDate}>
            <input type="date" max={todayISO()} value={v.registrationDate} onChange={set('registrationDate')} />
          </Field>
          <Field label="Insurance Expiry Date" required error={errors.insuranceExpiry} full>
            <input type="date" value={v.insuranceExpiry} onChange={set('insuranceExpiry')} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

import { useState } from 'react';
import { Save } from 'lucide-react';
import Modal from '../Modal.jsx';
import { Field } from '../Field.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../Toast.jsx';
import { DUTY_STATUSES, EMPLOYMENT_STATUSES } from '../../utils/constants.js';
import { todayISO } from '../../utils/helpers.js';

const PHONE = /^[6-9]\d{9}$/;
const LICENCE = /^[A-Z]{2}[0-9A-Z]{10,14}$/;

export default function DriverForm({ driver, onClose, onSaved }) {
  const { drivers, buses, getDriver, busOfDriver, addDriver, updateDriver } = useData();
  const toast = useToast();
  const editing = Boolean(driver);

  const [v, setV] = useState(() =>
    driver
      ? {
          name: driver.name,
          phone: driver.phone,
          licenceNo: driver.licenceNo,
          licenceExpiry: driver.licenceExpiry,
          joiningDate: driver.joiningDate,
          duty: driver.duty,
          status: driver.status,
          busId: busOfDriver(driver.id)?.id || '',
        }
      : { name: '', phone: '', licenceNo: '', licenceExpiry: '', joiningDate: todayISO(), duty: 'Off Duty', status: 'Active', busId: '' }
  );
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => {
    let val = e.target.value;
    if (k === 'licenceNo') val = val.toUpperCase().replace(/\s/g, '');
    if (k === 'phone') val = val.replace(/\D/g, '').slice(0, 10);
    setV((s) => ({ ...s, [k]: val }));
    setErrors((s) => ({ ...s, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    const others = drivers.filter((d) => d.id !== driver?.id);
    if (!v.name.trim()) e.name = 'Full name is required.';
    else if (v.name.trim().length < 3) e.name = 'Enter the full name (at least 3 characters).';
    else if (!/^[A-Za-z][A-Za-z .'-]*$/.test(v.name.trim())) e.name = 'Name can contain letters, spaces and . - \' only.';
    if (!v.phone) e.phone = 'Contact number is required.';
    else if (!PHONE.test(v.phone)) e.phone = 'Enter a valid 10-digit mobile number.';
    if (!v.licenceNo) e.licenceNo = 'Driving licence number is required.';
    else if (!LICENCE.test(v.licenceNo)) e.licenceNo = 'Use 12–16 letters/digits, e.g. UK0720180012345.';
    else if (others.some((d) => d.licenceNo === v.licenceNo)) e.licenceNo = 'This licence number is already registered.';
    if (!v.licenceExpiry) e.licenceExpiry = 'Licence expiry date is required.';
    if (!v.joiningDate) e.joiningDate = 'Joining date is required.';
    else if (v.joiningDate > todayISO()) e.joiningDate = 'Joining date cannot be in the future.';
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;
    const { busId, ...rest } = v;
    const values = { ...rest, name: v.name.trim() };
    if (editing) {
      updateDriver(driver.id, values, busId);
      toast(`Driver ${values.name} updated`);
    } else {
      const id = addDriver(values, busId);
      toast(`Driver ${values.name} added`);
      onSaved?.(id);
    }
    onClose();
  };

  return (
    <Modal
      title={editing ? `Edit Driver – ${driver.name}` : 'Add New Driver'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="driver-form" className="btn btn-primary"><Save size={16} /> {editing ? 'Save Changes' : 'Add Driver'}</button>
        </>
      }
    >
      <form id="driver-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Full Name" required error={errors.name} full>
            <input value={v.name} onChange={set('name')} />
          </Field>
          <Field label="Contact Number" required error={errors.phone}>
            <input inputMode="numeric" value={v.phone} onChange={set('phone')} placeholder="10-digit mobile" />
          </Field>
          <Field label="Driving Licence Number" required error={errors.licenceNo}>
            <input value={v.licenceNo} onChange={set('licenceNo')} maxLength={16} />
          </Field>
          <Field label="Licence Expiry Date" required error={errors.licenceExpiry}>
            <input type="date" value={v.licenceExpiry} onChange={set('licenceExpiry')} />
          </Field>
          <Field label="Joining Date" required error={errors.joiningDate}>
            <input type="date" max={todayISO()} value={v.joiningDate} onChange={set('joiningDate')} />
          </Field>
          <Field label="Assigned Bus" hint="Route comes from the bus. A bus already driven by someone else is reassigned.">
            <select value={v.busId} onChange={set('busId')}>
              <option value="">— Unassigned —</option>
              {buses.map((b) => {
                const other = b.driverId && b.driverId !== driver?.id ? getDriver(b.driverId) : null;
                return (
                  <option key={b.id} value={b.id}>
                    {b.busNumber} – {b.model}{other ? ` (now ${other.name})` : ''}
                  </option>
                );
              })}
            </select>
          </Field>
          <Field label="Duty Status" required>
            <select value={v.duty} onChange={set('duty')}>
              {DUTY_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Employment Status" required>
            <select value={v.status} onChange={set('status')}>
              {EMPLOYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
      </form>
    </Modal>
  );
}

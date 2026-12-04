import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { seedData } from '../data/seed.js';
import { load, save } from '../utils/storage.js';
import { docStatus, nextId } from '../utils/helpers.js';
import { useToast } from '../components/Toast.jsx';

/*
 * Single source of truth for the demo. Everything is stored in localStorage so CRUD
 * survives refreshes. To move to a real backend later, replace the bodies of the
 * addX / updateX / deleteX functions with API calls (Express + MongoDB) and keep
 * the same function names so the pages do not change.
 *
 * Relationships: a bus owns driverId and routeId. A driver's "assigned bus" and a
 * route's "assigned bus/driver" are derived from the buses so they can never disagree.
 */
const STORAGE_KEY = 'ubtms.data.v1';
const DataContext = createContext(null);

const assignDriver = (buses, driverId, busId) =>
  buses.map((b) => (b.id === busId ? { ...b, driverId } : b.driverId === driverId ? { ...b, driverId: '' } : b));

const assignRoute = (buses, routeId, busId) =>
  buses.map((b) => (b.id === busId ? { ...b, routeId } : b.routeId === routeId ? { ...b, routeId: '' } : b));

// make sure one driver / one route is attached to at most one bus
const exclusive = (buses, id) => {
  const me = buses.find((x) => x.id === id);
  return buses.map((x) =>
    x.id === id
      ? x
      : {
          ...x,
          driverId: me.driverId && x.driverId === me.driverId ? '' : x.driverId,
          routeId: me.routeId && x.routeId === me.routeId ? '' : x.routeId,
        }
  );
};

const syncFromDoc = (next, doc) => {
  if (doc.entityType === 'Bus' && doc.type === 'Insurance')
    next.buses = next.buses.map((b) => (b.id === doc.entityId ? { ...b, insuranceExpiry: doc.expiryDate } : b));
  if (doc.entityType === 'Driver' && doc.type === 'Driving Licence')
    next.drivers = next.drivers.map((d) => (d.id === doc.entityId ? { ...d, licenceExpiry: doc.expiryDate } : d));
  return next;
};

export function DataProvider({ children }) {
  const toast = useToast();
  const [db, setDb] = useState(() => {
    const s = load(STORAGE_KEY, null);
    return s && s.buses && s.drivers && s.routes && s.documents && s.activity ? s : seedData();
  });

  useEffect(() => {
    if (!save(STORAGE_KEY, db)) {
      toast('Browser storage is full – recent changes will not survive a refresh. Remove large uploaded files.', 'error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);

  const commit = (next, text, kind = 'info') => {
    const activity = text
      ? [
          { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, kind, text, time: new Date().toISOString() },
          ...next.activity,
        ].slice(0, 40)
      : next.activity;
    setDb({ ...next, activity });
  };

  /* ---------- lookups ---------- */
  const getBus = (id) => db.buses.find((b) => b.id === id);
  const getDriver = (id) => db.drivers.find((d) => d.id === id);
  const getRoute = (id) => db.routes.find((r) => r.id === id);
  const busOfDriver = (driverId) => db.buses.find((b) => b.driverId === driverId);
  const busOfRoute = (routeId) => db.buses.find((b) => b.routeId === routeId);
  const ownerLabel = (doc) => (doc.entityType === 'Bus' ? getBus(doc.entityId)?.busNumber || doc.entityId : doc.entityId);
  const ownerName = (doc) => (doc.entityType === 'Driver' ? getDriver(doc.entityId)?.name || '' : getBus(doc.entityId)?.model || '');

  /* ---------- buses ---------- */
  const addBus = (values) => {
    const id = nextId('BUS-', db.buses, 3);
    let buses = [...db.buses, { ...values, id, capacity: Number(values.capacity) }];
    buses = exclusive(buses, id);
    commit({ ...db, buses }, `Bus ${values.busNumber} registered`, 'bus');
    return id;
  };

  const updateBus = (id, values) => {
    let buses = db.buses.map((b) => (b.id === id ? { ...b, ...values, capacity: Number(values.capacity) } : b));
    buses = exclusive(buses, id);
    const documents = db.documents.map((d) =>
      d.entityType === 'Bus' && d.entityId === id && d.type === 'Insurance' && values.insuranceExpiry
        ? { ...d, expiryDate: values.insuranceExpiry }
        : d
    );
    commit({ ...db, buses, documents }, `Bus ${values.busNumber} updated`, 'bus');
  };

  const deleteBus = (id) => {
    const bus = getBus(id);
    commit(
      {
        ...db,
        buses: db.buses.filter((b) => b.id !== id),
        documents: db.documents.filter((d) => !(d.entityType === 'Bus' && d.entityId === id)),
      },
      `Bus ${bus?.busNumber || id} deleted`,
      'bus'
    );
  };

  /* ---------- drivers ---------- */
  const addDriver = (values, busId) => {
    const id = nextId('DRV-', db.drivers, 3);
    commit(
      { ...db, drivers: [...db.drivers, { ...values, id }], buses: assignDriver(db.buses, id, busId) },
      `Driver ${values.name} added`,
      'driver'
    );
    return id;
  };

  const updateDriver = (id, values, busId) => {
    const documents = db.documents.map((d) =>
      d.entityType === 'Driver' && d.entityId === id && d.type === 'Driving Licence'
        ? { ...d, expiryDate: values.licenceExpiry, docNumber: values.licenceNo }
        : d
    );
    commit(
      {
        ...db,
        drivers: db.drivers.map((d) => (d.id === id ? { ...d, ...values } : d)),
        buses: assignDriver(db.buses, id, busId),
        documents,
      },
      `Driver ${values.name} updated`,
      'driver'
    );
  };

  const deleteDriver = (id) => {
    const d = getDriver(id);
    commit(
      {
        ...db,
        drivers: db.drivers.filter((x) => x.id !== id),
        buses: db.buses.map((b) => (b.driverId === id ? { ...b, driverId: '' } : b)),
        documents: db.documents.filter((x) => !(x.entityType === 'Driver' && x.entityId === id)),
      },
      `Driver ${d?.name || id} removed`,
      'driver'
    );
  };

  /* ---------- routes ---------- */
  const addRoute = (values, busId) => {
    const id = nextId('RT-', db.routes, 2);
    commit(
      { ...db, routes: [...db.routes, { ...values, id }], buses: assignRoute(db.buses, id, busId) },
      `${values.name} created`,
      'route'
    );
    return id;
  };

  const updateRoute = (id, values, busId) =>
    commit(
      {
        ...db,
        routes: db.routes.map((r) => (r.id === id ? { ...r, ...values } : r)),
        buses: assignRoute(db.buses, id, busId),
      },
      `${values.name} updated`,
      'route'
    );

  const deleteRoute = (id) => {
    const r = getRoute(id);
    commit(
      {
        ...db,
        routes: db.routes.filter((x) => x.id !== id),
        buses: db.buses.map((b) => (b.routeId === id ? { ...b, routeId: '' } : b)),
      },
      `${r?.name || id} deleted`,
      'route'
    );
  };

  /* ---------- documents ---------- */
  const addDocument = (values) => {
    const id = nextId('DOC-', db.documents, 3);
    const doc = { ...values, id };
    const next = syncFromDoc({ ...db, documents: [...db.documents, doc] }, doc);
    commit(next, `${doc.type} document added for ${doc.entityType === 'Bus' ? getBus(doc.entityId)?.busNumber : doc.entityId}`, 'document');
    return id;
  };

  const updateDocument = (id, values) => {
    const doc = { ...db.documents.find((d) => d.id === id), ...values };
    const next = syncFromDoc({ ...db, documents: db.documents.map((d) => (d.id === id ? doc : d)) }, doc);
    commit(next, `Document ${id} (${doc.type}) updated`, 'document');
  };

  const deleteDocument = (id) =>
    commit({ ...db, documents: db.documents.filter((d) => d.id !== id) }, `Document ${id} deleted`, 'document');

  const resetData = () => setDb(seedData());

  /* ---------- derived ---------- */
  const documents = useMemo(() => db.documents.map((d) => ({ ...d, status: docStatus(d.expiryDate) })), [db.documents]);

  const stats = useMemo(() => {
    const b = db.buses;
    const expired = documents.filter((d) => d.status === 'Expired').length;
    const soon = documents.filter((d) => d.status === 'Expiring Soon').length;
    return {
      totalBuses: b.length,
      activeBuses: b.filter((x) => x.status === 'Active' || x.status === 'On Route').length,
      onRoute: b.filter((x) => x.status === 'On Route').length,
      inactiveBuses: b.filter((x) => x.status === 'Inactive').length,
      maintenanceBuses: b.filter((x) => x.status === 'Maintenance').length,
      totalDrivers: db.drivers.length,
      activeDrivers: db.drivers.filter((d) => d.status === 'Active').length,
      driversOnDuty: db.drivers.filter((d) => d.duty === 'On Duty').length,
      driversOffDuty: db.drivers.filter((d) => d.duty === 'Off Duty').length,
      totalRoutes: db.routes.length,
      activeRoutes: db.routes.filter((r) => r.status === 'Active').length,
      totalDocuments: documents.length,
      validDocs: documents.length - expired - soon,
      expiredDocs: expired,
      soonDocs: soon,
      expiringDocuments: expired + soon,
    };
  }, [db, documents]);

  const value = {
    ...db,
    documents,
    stats,
    getBus,
    getDriver,
    getRoute,
    busOfDriver,
    busOfRoute,
    ownerLabel,
    ownerName,
    addBus,
    updateBus,
    deleteBus,
    addDriver,
    updateDriver,
    deleteDriver,
    addRoute,
    updateRoute,
    deleteRoute,
    addDocument,
    updateDocument,
    deleteDocument,
    resetData,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);

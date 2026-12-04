import { Bus, UserRound, Route as RouteIcon, FileText, Download } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { PageHeader } from '../components/common.jsx';
import { downloadCsv, todayISO } from '../utils/helpers.js';

export default function Reports() {
  const { buses, drivers, routes, documents, getDriver, getRoute, busOfDriver, busOfRoute, ownerLabel } = useData();
  const toast = useToast();

  const exports = [
    {
      key: 'buses', title: 'Buses', icon: Bus, count: buses.length,
      rows: () => [
        ['Bus Number', 'Registration No', 'Model', 'Capacity', 'Driver', 'Route', 'Status', 'Registration Date', 'Insurance Expiry'],
        ...buses.map((b) => [b.busNumber, b.registrationNumber, b.model, b.capacity, getDriver(b.driverId)?.name || '', getRoute(b.routeId)?.name || '', b.status, b.registrationDate, b.insuranceExpiry]),
      ],
    },
    {
      key: 'drivers', title: 'Drivers', icon: UserRound, count: drivers.length,
      rows: () => [
        ['Driver ID', 'Name', 'Contact', 'Licence No', 'Licence Expiry', 'Bus', 'Joining Date', 'Duty', 'Employment'],
        ...drivers.map((d) => [d.id, d.name, d.phone, d.licenceNo, d.licenceExpiry, busOfDriver(d.id)?.busNumber || '', d.joiningDate, d.duty, d.status]),
      ],
    },
    {
      key: 'routes', title: 'Routes', icon: RouteIcon, count: routes.length,
      rows: () => [
        ['Route ID', 'Name', 'Start', 'Destination', 'Stops', 'Bus', 'Departure', 'Status'],
        ...routes.map((r) => [r.id, r.name, r.start, r.destination, r.stops.join(' > '), busOfRoute(r.id)?.busNumber || '', r.departureTime, r.status]),
      ],
    },
    {
      key: 'documents', title: 'Documents', icon: FileText, count: documents.length,
      rows: () => [
        ['Document ID', 'Bus / Driver', 'Type', 'Document No', 'Issue Date', 'Expiry Date', 'Status'],
        ...documents.map((d) => [d.id, ownerLabel(d), d.type, d.docNumber, d.issueDate, d.expiryDate, d.status]),
      ],
    },
  ];

  const run = (e) => {
    downloadCsv(`${e.key}-${todayISO()}.csv`, e.rows());
    toast(`${e.title} report downloaded`);
  };

  return (
    <>
      <PageHeader title="Reports" subtitle="Export current data as CSV (opens in Excel)" />
      <div className="grid two">
        {exports.map((e) => (
          <section className="card" key={e.key}>
            <div className="card-body mini-card">
              <span className="stat-icon tone-blue"><e.icon size={24} /></span>
              <div>
                <div className="card-title">{e.title} report</div>
                <div className="cell-sub">{e.count} records</div>
              </div>
              <button type="button" className="btn btn-ghost" style={{ marginLeft: 'auto' }} onClick={() => run(e)}><Download size={16} /> Export CSV</button>
            </div>
          </section>
        ))}
      </div>
      <p className="cell-sub mt">Charts, trip history and monthly summaries are planned for a later version.</p>
    </>
  );
}

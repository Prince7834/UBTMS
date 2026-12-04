import { Link, useNavigate } from 'react-router-dom';
import {
  Bus,
  CircleCheck,
  UserRound,
  Route as RouteIcon,
  FileText,
  TriangleAlert,
  Plus,
  Clock,
  Wrench,
  Activity,
  Bell,
} from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { StatCard, Avatar, EmptyState } from '../components/common.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import FleetMap from '../components/FleetMap.jsx';
import { expiryLabel, formatDate, formatTime, greeting, timeAgo } from '../utils/helpers.js';

const ACTIVITY_ICON = {
  bus: { icon: Bus, tone: 'blue' },
  driver: { icon: UserRound, tone: 'green' },
  document: { icon: FileText, tone: 'amber' },
  route: { icon: RouteIcon, tone: 'purple' },
  trip: { icon: Clock, tone: 'blue' },
  alert: { icon: TriangleAlert, tone: 'red' },
  info: { icon: Activity, tone: 'gray' },
};

export default function Dashboard() {
  const { stats, buses, drivers, routes, documents, activity, getDriver, getRoute, busOfDriver, busOfRoute, ownerLabel } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const recentBuses = [...buses].sort((a, b) => b.registrationDate.localeCompare(a.registrationDate)).slice(0, 5);
  const alerts = documents
    .filter((d) => d.status !== 'Valid')
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
    .slice(0, 7);
  const trips = routes
    .filter((r) => r.status === 'Active')
    .sort((a, b) => a.departureTime.localeCompare(b.departureTime))
    .slice(0, 5);
  const dutyList = [...drivers].sort((a, b) => (a.duty === b.duty ? a.name.localeCompare(b.name) : a.duty === 'On Duty' ? -1 : 1)).slice(0, 6);

  const statusRows = [
    { label: 'Active', count: stats.activeBuses - stats.onRoute, tone: 'green', icon: CircleCheck },
    { label: 'On Route', count: stats.onRoute, tone: 'blue', icon: Bus },
    { label: 'Inactive', count: stats.inactiveBuses, tone: 'gray', icon: Clock },
    { label: 'Maintenance', count: stats.maintenanceBuses, tone: 'amber', icon: Wrench },
  ];

  return (
    <>
      <section className="hero-greeting">
        <div>
          <h2>{greeting()}, {user?.name || 'Admin'}!</h2>
          <p>Welcome to the University Bus Transport dashboard. {stats.expiringDocuments > 0 ? `${stats.expiringDocuments} document${stats.expiringDocuments > 1 ? 's need' : ' needs'} your attention.` : 'All documents are up to date.'}</p>
        </div>
        <div className="page-actions">
          <Link to="/documents?status=attention" className="btn btn-ghost"><Bell size={16} /> Review alerts</Link>
          <Link to="/buses" className="btn btn-ghost"><Plus size={16} /> Manage buses</Link>
        </div>
      </section>

      <section className="stat-grid" aria-label="Summary">
        <StatCard to="/buses" icon={Bus} tone="blue" label="Total Buses" value={stats.totalBuses} sub="Registered" />
        <StatCard to="/buses" icon={CircleCheck} tone="green" label="Active Buses" value={stats.activeBuses} sub={`${stats.onRoute} on route`} />
        <StatCard to="/drivers" icon={UserRound} tone="blue" label="Total Drivers" value={stats.totalDrivers} sub={`${stats.driversOnDuty} on duty`} />
        <StatCard to="/routes" icon={RouteIcon} tone="green" label="Active Routes" value={stats.activeRoutes} sub={`of ${stats.totalRoutes} routes`} />
        <StatCard to="/documents" icon={FileText} tone="purple" label="Total Documents" value={stats.totalDocuments} sub={`${stats.validDocs} valid`} />
        <StatCard to="/documents?status=attention" icon={TriangleAlert} tone="red" label="Expiring Documents" value={stats.expiringDocuments} sub={`${stats.expiredDocs} expired · ${stats.soonDocs} soon`} />
      </section>

      <div className="grid wide-left">
        <section className="card">
          <div className="card-head">
            <h3 className="card-title">Live Bus Location</h3>
            <Link to="/routes" className="card-link">View routes</Link>
          </div>
          <FleetMap routes={routes} buses={buses} />
        </section>

        <section className="card">
          <div className="card-head">
            <h3 className="card-title">Upcoming Document Expiry Alerts</h3>
            <Link to="/documents?status=attention" className="card-link">View All</Link>
          </div>
          {alerts.length === 0 ? (
            <EmptyState icon={CircleCheck} title="No alerts" message="Every document is valid for more than 30 days." />
          ) : (
            <ul className="alert-list">
              {alerts.map((d) => (
                <li key={d.id}>
                  <Link to={`/documents/${d.id}`}>
                    <span className={`stat-icon tone-${d.status === 'Expired' ? 'red' : 'amber'}`} style={{ width: 36, height: 36 }}>
                      <FileText size={18} />
                    </span>
                    <span className="alert-main">
                      <span className="alert-title">{ownerLabel(d)}</span>
                      <span className="cell-sub" style={{ display: 'block' }}>{d.type}</span>
                    </span>
                    <span className="alert-right">
                      <span style={{ display: 'block', fontWeight: 700, fontSize: 13 }} className={d.status === 'Expired' ? 'txt-red' : 'txt-amber'}>{formatDate(d.expiryDate)}</span>
                      <span className="cell-sub">{expiryLabel(d.expiryDate)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid two mt">
        <section className="card">
          <div className="card-head">
            <h3 className="card-title">Recent Bus Registrations</h3>
            <Link to="/buses" className="card-link">View All</Link>
          </div>
          <div className="card-body flush table-wrap">
            <table>
              <thead>
                <tr><th>Bus No.</th><th>Model</th><th>Registered</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recentBuses.map((b) => (
                  <tr key={b.id} className="clickable" onClick={() => navigate(`/buses/${b.id}`)}>
                    <td className="cell-strong">{b.busNumber}</td>
                    <td>{b.model}</td>
                    <td className="nowrap">{formatDate(b.registrationDate)}</td>
                    <td><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h3 className="card-title">Driver Details &amp; Duty Status</h3>
            <Link to="/drivers" className="card-link">View All</Link>
          </div>
          <div className="card-body flush table-wrap">
            <table>
              <thead>
                <tr><th>Driver</th><th>Bus</th><th>Route</th><th>Duty</th></tr>
              </thead>
              <tbody>
                {dutyList.map((d) => {
                  const bus = busOfDriver(d.id);
                  const route = bus ? getRoute(bus.routeId) : null;
                  return (
                    <tr key={d.id} className="clickable" onClick={() => navigate(`/drivers/${d.id}`)}>
                      <td>
                        <div className="cell-person"><Avatar name={d.name} size={30} /><div><div className="cell-strong">{d.name}</div><div className="cell-sub">{d.id}</div></div></div>
                      </td>
                      <td>{bus?.busNumber || '—'}</td>
                      <td>{route ? route.name.split(' – ')[0] : '—'}</td>
                      <td><StatusBadge status={d.duty} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="grid three mt">
        <section className="card">
          <div className="card-head"><h3 className="card-title">Bus Status Overview</h3></div>
          <div className="card-body">
            {statusRows.map(({ label, count, tone, icon: Icon }) => (
              <div className="status-row" key={label}>
                <span className={`stat-icon tone-${tone}`} style={{ width: 34, height: 34, borderRadius: 9 }}><Icon size={17} /></span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, marginBottom: 4 }}>
                    <span>{label}</span><span>{count}</span>
                  </div>
                  <div className="bar"><span className={`bg-${tone === 'green' ? 'green' : tone === 'blue' ? 'blue' : tone === 'amber' ? 'amber' : 'gray'}`} style={{ width: `${stats.totalBuses ? (count / stats.totalBuses) * 100 : 0}%` }} /></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h3 className="card-title">Upcoming Trips</h3>
            <Link to="/routes" className="card-link">View All</Link>
          </div>
          {trips.length === 0 ? (
            <EmptyState title="No active routes" />
          ) : (
            <ul className="trip-list">
              {trips.map((r) => {
                const bus = busOfRoute(r.id);
                const driver = bus ? getDriver(bus.driverId) : null;
                return (
                  <li key={r.id}>
                    <Link to={`/routes/${r.id}`}>
                      <span className="alert-main">
                        <span className="alert-title">{bus?.busNumber || 'No bus assigned'}</span>
                        <span className="cell-sub" style={{ display: 'block' }}>{r.start} → {r.destination}{driver ? ` · ${driver.name}` : ''}</span>
                      </span>
                      <span className="nowrap" style={{ fontWeight: 700, color: 'var(--navy-700)' }}>{formatTime(r.departureTime)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head"><h3 className="card-title">Recent Activity</h3></div>
          <ul className="activity-list">
            {activity.slice(0, 7).map((a) => {
              const { icon: Icon, tone } = ACTIVITY_ICON[a.kind] || ACTIVITY_ICON.info;
              return (
                <li key={a.id}>
                  <span className={`act-icon tone-${tone}`}><Icon size={15} /></span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{a.text}</div>
                    <div className="cell-sub">{timeAgo(a.time)}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}

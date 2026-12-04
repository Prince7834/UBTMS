import { Link, useLocation } from 'react-router-dom';
import { Menu, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { Avatar } from './common.jsx';

const TITLES = {
  dashboard: 'Dashboard',
  buses: 'Buses',
  routes: 'Routes',
  drivers: 'Drivers',
  documents: 'Documents',
  notifications: 'Notifications',
  users: 'Users',
  reports: 'Reports',
  settings: 'Settings',
};

export default function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { stats } = useData();
  const title = TITLES[pathname.split('/')[1]] || '';
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" aria-label="Open menu" onClick={onMenu}>
        <Menu size={18} />
      </button>
      <h2 className="topbar-title">{title}</h2>
      <span className="topbar-date">{today}</span>
      <div className="topbar-right">
        <Link to="/notifications" className="bell" aria-label={`Notifications (${stats.expiringDocuments})`}>
          <Bell size={20} />
          {stats.expiringDocuments > 0 && <span className="dot-count">{stats.expiringDocuments}</span>}
        </Link>
        <div className="profile">
          <Avatar name={user?.name || 'Admin'} />
          <div className="profile-text">
            <div className="profile-name">{user?.name || 'Admin'}</div>
            <div className="profile-role">{user?.role || 'Transport Officer'}</div>
          </div>
        </div>
      </div>
    </header>
  );
}

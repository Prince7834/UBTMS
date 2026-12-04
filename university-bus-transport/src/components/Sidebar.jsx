import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Bus,
  Route as RouteIcon,
  UserRound,
  FileText,
  Bell,
  Users,
  ClipboardList,
  Settings,
  LogOut,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/buses', label: 'Buses', icon: Bus },
  { to: '/routes', label: 'Routes', icon: RouteIcon },
  { to: '/drivers', label: 'Drivers', icon: UserRound },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/notifications', label: 'Notifications', icon: Bell, badge: true },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/reports', label: 'Reports', icon: ClipboardList },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  const { stats } = useData();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className={`sidebar${open ? ' open' : ''}`} aria-label="Main navigation">
      <div className="brand">
        <span className="brand-logo"><GraduationCap size={24} /></span>
        <div>
          <div className="brand-name">DBUU</div>
          <div className="brand-sub">Transport System</div>
        </div>
      </div>
      <nav className="nav">
        {NAV.map(({ to, label, icon: Icon, badge }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`} onClick={onClose}>
            <Icon size={19} />
            <span>{label}</span>
            {badge && stats.expiringDocuments > 0 && <span className="nav-count">{stats.expiringDocuments}</span>}
          </NavLink>
        ))}
        <div className="nav-sep" />
        <button type="button" className="nav-item" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </nav>
      <div className="sidebar-foot">University Bus Transport Management System · MCA Minor Project</div>
    </aside>
  );
}

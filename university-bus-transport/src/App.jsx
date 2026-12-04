import { Navigate, Route, Routes, useLocation, Link } from 'react-router-dom';
import { ToastProvider } from './components/Toast.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { DataProvider } from './context/DataContext.jsx';
import Layout from './components/Layout.jsx';
import { EmptyState } from './components/common.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Buses from './pages/Buses.jsx';
import BusDetails from './pages/BusDetails.jsx';
import Drivers from './pages/Drivers.jsx';
import DriverDetails from './pages/DriverDetails.jsx';
import Documents from './pages/Documents.jsx';
import DocumentDetails from './pages/DocumentDetails.jsx';
import RoutesPage from './pages/Routes.jsx';
import RouteDetails from './pages/RouteDetails.jsx';
import Notifications from './pages/Notifications.jsx';
import Users from './pages/Users.jsx';
import Reports from './pages/Reports.jsx';
import SettingsPage from './pages/Settings.jsx';

function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <DataProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              element={
                <RequireAuth>
                  <Layout />
                </RequireAuth>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="buses" element={<Buses />} />
              <Route path="buses/:id" element={<BusDetails />} />
              <Route path="routes" element={<RoutesPage />} />
              <Route path="routes/:id" element={<RouteDetails />} />
              <Route path="drivers" element={<Drivers />} />
              <Route path="drivers/:id" element={<DriverDetails />} />
              <Route path="documents" element={<Documents />} />
              <Route path="documents/:id" element={<DocumentDetails />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="users" element={<Users />} />
              <Route path="reports" element={<Reports />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route
                path="*"
                element={
                  <div className="card">
                    <EmptyState title="Page not found" message="The page you are looking for does not exist." action={<Link className="btn btn-primary" to="/dashboard">Go to Dashboard</Link>} />
                  </div>
                }
              />
            </Route>
          </Routes>
        </DataProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

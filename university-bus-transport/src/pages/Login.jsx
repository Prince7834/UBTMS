import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { GraduationCap, Bus, MapPin, FileText, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Field } from '../components/Field.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password) return setError('Enter both username and password.');
    if (!login(username, password)) return setError('Invalid username or password.');
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="login-page">
      <section className="login-side">
        <span className="brand-logo" style={{ width: 56, height: 56 }}><GraduationCap size={30} /></span>
        <h1>University Bus Transport Management System</h1>
        <p>Manage buses, routes, drivers and compliance documents in one place.</p>
        <ul>
          <li><Bus size={18} /> Bus, driver and route management</li>
          <li><FileText size={18} /> Document tracking with expiry alerts</li>
          <li><MapPin size={18} /> Live tracking and WhatsApp updates (planned)</li>
          <li><ShieldCheck size={18} /> Admin dashboard</li>
        </ul>
      </section>
      <section className="login-form-wrap">
        <form className="login-form" onSubmit={submit} noValidate>
          <div>
            <h2>Admin Login</h2>
            <p className="page-sub">Sign in to open the dashboard</p>
          </div>
          <Field label="Username" required>
            <input value={username} onChange={(e) => { setUsername(e.target.value); setError(''); }} autoComplete="username" />
          </Field>
          <Field label="Password" required error={error}>
            <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} autoComplete="current-password" />
          </Field>
          <button type="submit" className="btn btn-primary">Sign in</button>
          <div className="demo-hint">
            Demo login (frontend only): <b>admin</b> / <b>admin123</b>
          </div>
        </form>
      </section>
    </div>
  );
}

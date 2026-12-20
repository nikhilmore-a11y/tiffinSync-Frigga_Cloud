import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import useAuth from '../../hooks/useAuth.js';
import { ROLES } from '../../utils/constants.js';
import './LoginPage.css';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    const next = {};
    if (!form.email) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email';
    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters';
    setErrors(next);
    if (!Object.keys(next).length) setNotice('Authentication is not available yet. It arrives in the next development stage.');
  }

  function preview(role) {
    login(role);
    navigate(role === ROLES.STUDENT ? '/student' : '/vendor');
  }

  return (
    <AuthLayout title="Log in">
      {import.meta.env.DEV && (
        <aside className="dev-preview">
          <strong>Developer preview</strong>
          <p>View an in-memory role preview.</p>
          <div>
            <Button size="sm" variant="secondary" type="button" onClick={() => preview(ROLES.STUDENT)}>Preview as Student</Button>
            <Button size="sm" variant="secondary" type="button" onClick={() => preview(ROLES.VENDOR)}>Preview as Vendor</Button>
          </div>
        </aside>
      )}
      <form className="auth-form" onSubmit={submit} noValidate>
        <Input label="Email" id="login-email" type="email" value={form.email} error={errors.email} aria-invalid={Boolean(errors.email)} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Password" id="login-password" type="password" value={form.password} error={errors.password} aria-invalid={Boolean(errors.password)} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {notice && <InlineAlert tone="info">{notice}</InlineAlert>}
        <Button type="submit">Log in</Button>
      </form>
      <p className="auth-switch">No account? <Link to="/register">Register</Link></p>
    </AuthLayout>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import useAuth from '../../hooks/useAuth.js';
import './LoginPage.css';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, sessionError } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    const next = {};
    if (!form.email) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email';
    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters';
    setErrors(next);
    setServerError('');
    if (Object.keys(next).length) return;

    setIsSubmitting(true);
    try {
      const user = await login(form);
      navigate(user.role === 'student' ? '/student' : '/vendor', { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Log in">
      {sessionError && <InlineAlert tone="error">{sessionError}</InlineAlert>}
      <form className="auth-form" onSubmit={submit} noValidate>
        <Input label="Email" id="login-email" type="email" value={form.email} error={errors.email} aria-invalid={Boolean(errors.email)} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Password" id="login-password" type="password" value={form.password} error={errors.password} aria-invalid={Boolean(errors.password)} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {serverError && <InlineAlert tone="error">{serverError}</InlineAlert>}
        <Button type="submit" loading={isSubmitting}>Log in</Button>
      </form>
      <p className="auth-switch">No account? <Link to="/register">Register</Link></p>
    </AuthLayout>
  );
}

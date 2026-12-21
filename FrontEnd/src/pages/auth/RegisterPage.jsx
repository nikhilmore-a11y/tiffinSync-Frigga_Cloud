import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Button from '../../components/ui/Button.jsx';
import InlineAlert from '../../components/ui/InlineAlert.jsx';
import useAuth from '../../hooks/useAuth.js';
import './LoginPage.css';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    const next = {};
    if (!form.name) next.name = 'Name is required';
    if (!form.email) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email';
    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters';
    if (!form.role) next.role = 'Role is required';
    setErrors(next);
    setServerError('');
    if (Object.keys(next).length) return;

    setIsSubmitting(true);
    try {
      const user = await register(form);
      navigate(user.role === 'student' ? '/student' : '/vendor', { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Create account">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <Input label="Name" id="register-name" value={form.name} error={errors.name} aria-invalid={Boolean(errors.name)} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="Email" id="register-email" type="email" value={form.email} error={errors.email} aria-invalid={Boolean(errors.email)} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Password" id="register-password" type="password" value={form.password} error={errors.password} aria-invalid={Boolean(errors.password)} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <Select label="Role" id="register-role" value={form.role} error={errors.role} aria-invalid={Boolean(errors.role)} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="">Select a role</option>
          <option value="student">Student</option>
          <option value="vendor">Vendor</option>
        </Select>
        {serverError && <InlineAlert tone="error">{serverError}</InlineAlert>}
        <Button type="submit" loading={isSubmitting}>Register</Button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthLayout>
  );
}

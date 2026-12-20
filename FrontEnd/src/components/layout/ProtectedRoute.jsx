import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(role)) return <Navigate to={role === 'student' ? '/student' : '/vendor'} replace />;
  return <Outlet />;
}

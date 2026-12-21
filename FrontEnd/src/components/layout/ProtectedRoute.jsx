import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import { LoadingBlock } from '../ui/Spinner.jsx';
import './ProtectedRoute.css';

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, isLoading, role } = useAuth();
  if (isLoading) return <main className="route-loading"><LoadingBlock label="Checking your session" /></main>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(role)) return <Navigate to={role === 'student' ? '/student' : '/vendor'} replace />;
  return <Outlet />;
}

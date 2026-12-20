import { Navigate, Route, Routes } from 'react-router-dom';
import useAuth from './hooks/useAuth.js';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import StudentLayout from './layouts/StudentLayout.jsx';
import VendorLayout from './layouts/VendorLayout.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import VendorDashboard from './pages/vendor/VendorDashboard.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { ROLES } from './utils/constants.js';

function RootRedirect() {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={role === ROLES.STUDENT ? '/student' : '/vendor'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
        <Route element={<StudentLayout />}>
          <Route path="/student" element={<StudentDashboard />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute allowedRoles={[ROLES.VENDOR]} />}>
        <Route element={<VendorLayout />}>
          <Route path="/vendor" element={<VendorDashboard />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

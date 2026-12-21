import { Navigate, Route, Routes } from 'react-router-dom';
import useAuth from './hooks/useAuth.js';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import StudentLayout from './layouts/StudentLayout.jsx';
import VendorLayout from './layouts/VendorLayout.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import StudentHome from './pages/student/StudentHome.jsx';
import JoinMessPage from './pages/student/JoinMessPage.jsx';
import MyMessPage from './pages/student/MyMessPage.jsx';
import VendorHome from './pages/vendor/VendorHome.jsx';
import MessSetupPage from './pages/vendor/MessSetupPage.jsx';
import StudentsPage from './pages/vendor/StudentsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { ROLES } from './utils/constants.js';
import { LoadingBlock } from './components/ui/Spinner.jsx';

function RootRedirect() {
  const { isAuthenticated, isLoading, role } = useAuth();
  if (isLoading) return <main className="route-loading"><LoadingBlock label="Checking your session" /></main>;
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
          <Route path="/student" element={<StudentHome />} />
          <Route path="/student/join" element={<JoinMessPage />} />
          <Route path="/student/mess" element={<MyMessPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute allowedRoles={[ROLES.VENDOR]} />}>
        <Route element={<VendorLayout />}>
          <Route path="/vendor" element={<VendorHome />} />
          <Route path="/vendor/setup" element={<MessSetupPage />} />
          <Route path="/vendor/students" element={<StudentsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

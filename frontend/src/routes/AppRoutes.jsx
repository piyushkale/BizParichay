import { Routes, Route } from 'react-router-dom';
import HomePage from '../pages/HomePage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import VerifyEmailPage from '../pages/VerifyEmailPage.jsx';
import ForgotPasswordPage from '../pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from '../pages/ResetPasswordPage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import AdminPage from '../pages/AdminPage.jsx';
import AdminUserDetailPage from '../pages/AdminUserDetailPage.jsx';
import PublicProfilePage from '../pages/PublicProfilePage.jsx';
import PublicStatusPage from '../pages/PublicStatusPage.jsx';
import StaticInfoPage from '../pages/StaticInfoPage.jsx';
import { WorkerRoute, AdminRoute } from '../components/ProtectedRoute.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route path="/about" element={<StaticInfoPage page="about" />} />
      <Route path="/terms" element={<StaticInfoPage page="terms" />} />
      <Route path="/privacy" element={<StaticInfoPage page="privacy" />} />

      <Route
        path="/dashboard"
        element={
          <WorkerRoute>
            <DashboardPage />
          </WorkerRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/users/:id"
        element={
          <AdminRoute>
            <AdminUserDetailPage />
          </AdminRoute>
        }
      />

      <Route path="/:slug/s/:statusId" element={<PublicStatusPage />} />
      <Route path="/:slug" element={<PublicProfilePage />} />
    </Routes>
  );
}

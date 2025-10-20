import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

// Auth pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import Setup2FA from '../pages/auth/Setup2FA';

// Profile
import Profile from '../pages/Profile';

// SuperAdmin pages
import SuperAdminLayout from '../layouts/SuperAdminLayout';
import SuperAdminDashboard from '../pages/superadmin/Dashboard';
import CompaniesPage from '../pages/superadmin/Companies';
import UsersPage from '../pages/superadmin/Users';
import PlansPage from '../pages/superadmin/Plans';
import BillingPage from '../pages/superadmin/Billing';

// Company Admin pages
import CompanyAdminLayout from '../layouts/CompanyAdminLayout';
import CompanyDashboard from '../pages/company/Dashboard';
import BotsPage from '../pages/company/Bots';
import ChannelsPage from '../pages/company/Channels';
import AnalyticsPage from '../pages/company/Analytics';
import SupportPage from '../pages/company/Support';

// Public pages
import NotFound from '../pages/NotFound';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected 2FA Setup */}
      <Route
        path="/setup-2fa"
        element={
          <ProtectedRoute>
            <Setup2FA />
          </ProtectedRoute>
        }
      />

      {/* SuperAdmin Routes */}
      <Route
        path="/superadmin/*"
        element={
          <ProtectedRoute requiredRole="SuperAdmin">
            <SuperAdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/superadmin/dashboard" replace />} />
        <Route path="dashboard" element={<SuperAdminDashboard />} />
        <Route path="companies" element={<CompaniesPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="plans" element={<PlansPage />} />
        <Route path="billing" element={<BillingPage />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Company Admin Routes */}
      <Route
        path="/company/*"
        element={
          <ProtectedRoute requiredRole="CompanyAdmin">
            <CompanyAdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/company/dashboard" replace />} />
        <Route path="dashboard" element={<CompanyDashboard />} />
        <Route path="bots" element={<BotsPage />} />
        <Route path="channels" element={<ChannelsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Default Redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;

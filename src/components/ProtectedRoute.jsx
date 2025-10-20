import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, isSuperAdmin, isCompanyAdmin } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Check role-based access
  if (requiredRole) {
    if (requiredRole === 'SuperAdmin' && !isSuperAdmin()) {
      return <Navigate to="/company/dashboard" replace />;
    }

    if (requiredRole === 'CompanyAdmin' && !isCompanyAdmin() && !isSuperAdmin()) {
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;

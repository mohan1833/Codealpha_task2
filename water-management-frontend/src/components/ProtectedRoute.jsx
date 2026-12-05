import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth, getUserRole } from "../services/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, isLoggedIn } = useAuth();

  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }

  const role = getUserRole(user);

  if (allowedRoles && Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    if (!allowedRoles.includes(role)) {
      // Redirect to the user's specific dashboard matching their role
      if (role === "SUPER_ADMIN") {
        return <Navigate to="/dashboard/super-admin" replace />;
      } else if (role === "COMMUNITY_ADMIN") {
        return <Navigate to="/dashboard/community-admin" replace />;
      } else if (role === "RESIDENT") {
        return <Navigate to="/dashboard/resident" replace />;
      }
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
}

export default ProtectedRoute;
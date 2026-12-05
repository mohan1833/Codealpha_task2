import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth, getUserRole } from "./services/AuthContext";
import { ThemeProvider } from "./services/ThemeContext";

import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import About from "./pages/About";
import Features from "./pages/Features";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ResidentSetup from "./pages/ResidentSetup";
import ResetPassword from "./pages/ResetPassword";
import Unauthorized from "./pages/Unauthorized";

import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import CommunityAdminDashboard from "./pages/CommunityAdminDashboard";
import ResidentDashboard from "./pages/ResidentDashboard";

import Invoices from "./pages/Invoices";
import BillingCycles from "./pages/BillingCycles";
import TariffPlans from "./pages/TariffPlans";
import BulkPurchases from "./pages/BulkPurchases";
import MeterReadings from "./pages/MeterReadings";
import Residents from "./pages/Residents";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";

function DashboardIndexRedirect() {
  const { user, isLoggedIn } = useAuth();
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }
  const role = getUserRole(user);
  if (role === "SUPER_ADMIN") {
    return <Navigate to="/dashboard/super-admin" replace />;
  } else if (role === "COMMUNITY_ADMIN") {
    return <Navigate to="/dashboard/community-admin" replace />;
  } else {
    return <Navigate to="/dashboard/resident" replace />;
  }
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/features" element={<Features />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/accept-invitation" element={<ResidentSetup />} />
            <Route path="/resident-setup" element={<ResidentSetup />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/403" element={<Unauthorized />} />

            {/* General Dashboard Redirect */}
            <Route path="/dashboard" element={<DashboardIndexRedirect />} />

            {/* Portal Dashboards with Strict Single-Role Protection */}
            <Route
              path="/dashboard/super-admin"
              element={
                <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
                  <SuperAdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard/community-admin"
              element={
                <ProtectedRoute allowedRoles={["COMMUNITY_ADMIN"]}>
                  <CommunityAdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard/resident"
              element={
                <ProtectedRoute allowedRoles={["RESIDENT"]}>
                  <ResidentDashboard />
                </ProtectedRoute>
              }
            />

            {/* Sub-Pages & Features */}
            <Route
              path="/invoices"
              element={
                <ProtectedRoute>
                  <Invoices />
                </ProtectedRoute>
              }
            />

            <Route
              path="/billing-cycles"
              element={
                <ProtectedRoute allowedRoles={["COMMUNITY_ADMIN", "SUPER_ADMIN"]}>
                  <BillingCycles />
                </ProtectedRoute>
              }
            />

            <Route
              path="/tariff-plans"
              element={
                <ProtectedRoute allowedRoles={["COMMUNITY_ADMIN", "SUPER_ADMIN"]}>
                  <TariffPlans />
                </ProtectedRoute>
              }
            />

            <Route
              path="/bulk-purchases"
              element={
                <ProtectedRoute allowedRoles={["COMMUNITY_ADMIN", "SUPER_ADMIN"]}>
                  <BulkPurchases />
                </ProtectedRoute>
              }
            />

            <Route
              path="/meter-readings"
              element={
                <ProtectedRoute>
                  <MeterReadings />
                </ProtectedRoute>
              }
            />

            <Route
              path="/residents"
              element={
                <ProtectedRoute allowedRoles={["COMMUNITY_ADMIN", "SUPER_ADMIN"]}>
                  <Residents />
                </ProtectedRoute>
              }
            />

            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <Reports />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />

            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <Notifications />
                </ProtectedRoute>
              }
            />

            {/* 404 Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "@/src/contexts/AuthContext";
import Home from "@/src/pages/Home";
import Dashboard from "@/src/pages/Dashboard";
import CourseDetail from "@/src/pages/CourseDetail";
import Admin from "@/src/pages/Admin";
import Sidebar from "@/src/components/layout/Sidebar";
import Header from "@/src/components/layout/Header";

const ProtectedRoute = ({ children, requireAdmin = false }: { children: React.ReactNode; requireAdmin?: boolean }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) return <div className="h-screen w-full flex items-center justify-center font-sans text-slate-500 bg-slate-50">Loading Accmonde...</div>;
  if (!user) return <Navigate to="/" />;
  if (requireAdmin && !isAdmin) return <Navigate to="/dashboard" />;

  return <>{children}</>;
};

function AppRoutes() {
  const location = useLocation();
  const isAuthPage = location.pathname === "/";

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex overflow-hidden">
      {!isAuthPage && <Sidebar />}
      
      <div className="flex-1 flex flex-col min-w-0">
        {!isAuthPage && <Header />}
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/course/:courseId"
              element={
                <ProtectedRoute>
                  <CourseDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <Admin />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

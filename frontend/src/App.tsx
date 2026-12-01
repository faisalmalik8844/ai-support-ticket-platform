import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { TicketList } from './pages/TicketList';
import { CreateTicket } from './pages/CreateTicket';
import { TicketDetails } from './pages/TicketDetails';
import { Dashboard } from './pages/Dashboard';

export const App: React.FC = () => {
  const { user, isStaff, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-3 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 text-sm font-medium text-slate-500">Initializing session...</p>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={user ? <Navigate to={isStaff ? '/dashboard' : '/tickets'} replace /> : <Login />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/tickets" replace /> : <Register />}
      />

      {/* Protected Routes inside AppLayout */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/"
          element={<Navigate to={isStaff ? '/dashboard' : '/tickets'} replace />}
        />
        <Route
          path="/tickets"
          element={
            <AppLayout>
              <TicketList />
            </AppLayout>
          }
        />
        <Route
          path="/tickets/new"
          element={
            <AppLayout>
              <CreateTicket />
            </AppLayout>
          }
        />
        <Route
          path="/tickets/:id"
          element={
            <AppLayout>
              <TicketDetails />
            </AppLayout>
          }
        />

        {/* Staff Only Route */}
        <Route element={<ProtectedRoute requireStaff />}>
          <Route
            path="/dashboard"
            element={
              <AppLayout>
                <Dashboard />
              </AppLayout>
            }
          />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/tickets" replace />} />
    </Routes>
  );
};

export default App;

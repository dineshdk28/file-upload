import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';
import Login       from './pages/Login';
import Register    from './pages/Register';
import FolderView  from './pages/FolderView';
import Admin       from './pages/Admin';
import NotFound    from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <FolderView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/folder/:id"
        element={
          <ProtectedRoute>
            <FolderView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <Admin />
          </AdminRoute>
        }
      />

      {/* Redirects */}
      <Route path="/"  element={<Navigate to="/dashboard" replace />} />
      <Route path="*"  element={<NotFound />} />
    </Routes>
  );
}

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function dashboardForRole(role) {
  return role ? `/${role}` : '/login';
}

export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, loading, role } = useAuth();

  if (loading) return <div className="auth-loading" role="status">Loading session…</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(role)) return <Navigate to={dashboardForRole(role)} replace />;
  return children;
}

import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isTokenExpired } from '../utils/auth';

export default function ProtectedRoute({ children }) {
  const { token, logout } = useAuth();
  const location = useLocation();

  const hasToken = Boolean(token);
  const expired = hasToken && isTokenExpired(token);

  useEffect(() => {
    if (expired) {
      logout();
    }
  }, [expired, logout]);

  if (!hasToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (expired) {
    return (
      <Navigate
        to="/login?expired=1"
        state={{ from: location, expired: true }}
        replace
      />
    );
  }

  return children;
}

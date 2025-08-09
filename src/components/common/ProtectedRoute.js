import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function AdminRoute({ children }) {
  const { currentUser, isAdmin, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  if (!isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return children;
}

export function OfficerRoute({ children }) {
  const { currentUser, isOfficer, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  if (!isOfficer) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return children;
}

export function AuthRoute({ children }) {
  const { currentUser, userRole } = useAuth();
  
  if (currentUser) {
    if (userRole === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (userRole === 'officer') {
      return <Navigate to="/officer/dashboard" replace />;
    }
  }
  
  return children;
}

// components/GuestRoute.jsx
import { Navigate, Outlet } from 'react-router-dom';
import { isAuthenticated } from '../../utils/auth';

const GuestRoute = () => {
  // Check if user is authenticated
  if (isAuthenticated()) {
    // Redirect to dashboard if already logged in
    return <Navigate to="/dashboard" replace />;
  }

  // Render child routes if not authenticated
  return <Outlet />;
};

export default GuestRoute;
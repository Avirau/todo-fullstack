// Login and sign-up pages: logged-in users are sent to the dashboard instead.
import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import AppSkeleton from './AppSkeleton.jsx';

export default function PublicOnlyRoute() {
  const { status } = useAuth();
  if (status === 'loading') return <AppSkeleton />;
  if (status === 'authenticated') return <Navigate to="/" replace />;
  return <Outlet />;
}

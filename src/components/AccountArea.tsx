import { Outlet } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';

/**
 * Wraps the pages that need to know who is signed in (portal, admin, sign-in).
 * Keeping this here, not around the whole site, means public pages never load
 * the sign-in and database code.
 */
export default function AccountArea() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

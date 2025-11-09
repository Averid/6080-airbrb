import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { NotificationsProvider } from '../context/NotificationsContext';
import NotificationsBell from './NotificationsBell';
import { btn } from '../theme';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <NotificationsProvider>
      <a href="#main" style={{ position: 'absolute', left: -9999 }}>Skip to content</a>
      <nav style={{ display: 'flex', gap: 12, padding: 12, borderBottom: '1px solid #ddd' }} aria-label="Main navigation">
        <Link to="/">AirBrB</Link>
        <Link to="/listings">All Listings</Link>
        {user && (
          <>
            <Link to="/host/listings">My Hosted Listings</Link>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
              <NotificationsBell />
              <button style={btn('base')} onClick={handleLogout} aria-label="Logout">Logout</button>
            </div>
          </>
        )}
        {!user && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <Link to="/login" style={btn('base')}>Login</Link>
            <Link to="/register" style={btn('primary')}>Register</Link>
          </div>
        )}
      </nav>
    </NotificationsProvider>
  );
}



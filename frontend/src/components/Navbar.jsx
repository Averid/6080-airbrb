import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { NotificationsProvider } from '../context/NotificationsContext';
import NotificationsBell from './NotificationsBell';
import { btn } from '../theme';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname === '/listings';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <NotificationsProvider>
      <a href="#main" style={{ position: 'absolute', left: -9999 }}>Skip to content</a>
      <nav className={styles.navbar} aria-label="Main navigation">
        <Link to="/" className={styles.logo}>AirBrB</Link>
        <Link 
          to="/listings" 
          className={`${styles.navLink} ${isActive('/listings') ? styles.navLinkActive : ''}`}
        >
          All Listings
        </Link>
        {user && (
          <>
            <Link 
              to="/host/listings" 
              className={`${styles.navLink} ${isActive('/host/listings') ? styles.navLinkActive : ''}`}
            >
              My Hosted Listings
            </Link>
            <div className={styles.rightSection}>
              <NotificationsBell />
              <button style={btn('base')} onClick={handleLogout} aria-label="Logout">Logout</button>
            </div>
          </>
        )}
        {!user && (
          <div className={styles.rightSection}>
            <Link to="/login" style={btn('base')}>Login</Link>
            <Link to="/register" style={btn('primary')}>Register</Link>
          </div>
        )}
      </nav>
    </NotificationsProvider>
  );
}



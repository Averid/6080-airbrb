import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Login.module.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    
    try {
      await login(email.trim(), password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials and try again.');
    }
  } 

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-label="Airbrb introduction">
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <p className={styles.heroBadge}>Airbrb Curated</p>
          <h1>Welcome back to the global travel community</h1>
          <p>
            Sign in to keep exploring inspiring stays and experiences and stay connected with hosts around the world.
          </p>
        </div>
        <div className={styles.heroCta}>
          <span>New to Airbrb?</span>
          <Link to="/register">Create an account</Link>
        </div>
      </section>

      <section className={styles.formWrapper}>
        <form className={styles.card} onSubmit={onSubmit}>
          <div className={styles.cardHeader}>
            <h2>Sign in to Airbrb</h2>
            <p>Use your email to log in and start planning your next trip.</p>
          </div>

          {error && (
            <div role="alert" className={styles.error}>
              {error}
            </div>
          )}

          <label className={styles.field}>
            <span>Email</span>
            <input
              aria-label="Email"
              placeholder="name@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
            />
          </label>

          <label className={styles.field}>
            <span>Password</span>
            <input
              aria-label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
            />
          </label>

          <div className={styles.extra}>
            <label>
              <input type="checkbox" /> Remember me
            </label>
          </div>

          <button type="submit" className={styles.submit}>
            Sign in
          </button>

          <p className={styles.footer}>
            Don't have an account? <Link to="/register">Sign up as a guest or host</Link>
          </p>
        </form>
      </section>
    </div>
  );
}



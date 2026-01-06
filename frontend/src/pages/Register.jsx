import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Login.module.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    try {
      await register(name.trim(), email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className={styles.page}>
      <section className={`${styles.hero} ${styles.heroRegister}`} aria-label="Create your Airbrb account">
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <p className={styles.heroBadge}>Airbrb Community</p>
          <h1>Share your space or find your next stay</h1>
          <p>
            Set up your Airbrb profile to start booking unique homes, hosting travelers, and managing your trips with ease.
          </p>
        </div>
        <div className={styles.heroCta}>
          <span>Already have an account?</span>
          <Link to="/login">Sign in</Link>
        </div>
      </section>

      <section className={styles.formWrapper}>
        <form className={styles.card} onSubmit={onSubmit}>
          <div className={styles.cardHeader}>
            <h2>Create your Airbrb account</h2>
            <p>Tell us a bit about yourself to unlock the full Airbrb experience.</p>
          </div>

          {error && (
            <div role="alert" className={styles.error}>
              {error}
            </div>
          )}

          <label className={styles.field}>
            <span>Full name</span>
            <input
              aria-label="Full name"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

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
              placeholder="Create a password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              minLength={8}
              required
            />
          </label>

          <label className={styles.field}>
            <span>Confirm password</span>
            <input
              aria-label="Confirm password"
              placeholder="Re-enter password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              type="password"
              minLength={8}
              required
            />
          </label>

          <p className={styles.helperText}>
            Use at least 8 characters with a mix of letters and numbers for a stronger password.
          </p>

          <p className={styles.disclaimer}>
            By selecting Create account you agree to our Terms of Service and acknowledge the Privacy Policy.
          </p>

          <button type="submit" className={styles.submit}>
            Create account
          </button>

          <p className={styles.footer}>
            Already a member? <Link to="/login">Sign in here</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
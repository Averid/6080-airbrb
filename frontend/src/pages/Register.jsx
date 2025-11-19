import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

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
    <div className="login-page register-page">
      <section className="login-hero" aria-label="Create your Airbrb account">
        <div className="login-hero-overlay" />
        <div className="login-hero-content">
          <p className="login-hero-badge">Airbrb Community</p>
          <h1>Share your space or find your next stay</h1>
          <p>
            Set up your Airbrb profile to start booking unique homes, hosting travelers, and managing your trips with ease.
          </p>
        </div>
        <div className="login-hero-cta">
          <span>Already have an account?</span>
          <Link to="/login">Sign in</Link>
        </div>
      </section>

      <section className="login-form-wrapper">
        <form className="login-card" onSubmit={onSubmit}>
          <div className="login-card-header">
            <h2>Create your Airbrb account</h2>
            <p>Tell us a bit about yourself to unlock the full Airbrb experience.</p>
          </div>

          {error && (
            <div role="alert" className="login-error">
              {error}
            </div>
          )}

          <label className="login-field">
            <span>Full name</span>
            <input
              aria-label="Full name"
              placeholder="Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <label className="login-field">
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

          <label className="login-field">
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

          <label className="login-field">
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

          <p className="login-helper-text">
            Use at least 8 characters with a mix of letters and numbers for a stronger password.
          </p>

          <p className="login-disclaimer">
            By selecting Create account you agree to our Terms of Service and acknowledge the Privacy Policy.
          </p>

          <button type="submit" className="login-submit">
            Create account
          </button>

          <p className="login-footer">
            Already a member? <Link to="/login">Sign in here</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
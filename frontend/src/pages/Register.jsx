import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { btn } from '../theme';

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
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ maxWidth: 400, margin: '24px auto', display: 'grid', gap: 12 }}>
      <h2>Register</h2>
      {error && <div role="alert" style={{ color: 'red' }}>{error}</div>}
      <input aria-label="Name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <input aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
      <input aria-label="Confirm password" placeholder="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} type="password" />
      <button type="submit" style={btn('primary')}>Create account</button>
    </form>
  );
}



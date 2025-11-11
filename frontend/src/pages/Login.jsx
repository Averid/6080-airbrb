import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { btn } from '../theme';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError(''); 
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  } 

  return (
    <form onSubmit={onSubmit} style={{ maxWidth: 400, margin: '24px auto', display: 'grid', gap: 12 }}>
      <h2>Login</h2>
      {error && <div role="alert" style={{ color: 'red' }}>{error}</div>}
      <input aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
      <button type="submit" style={btn('primary')}>Login</button>
    </form>
  );
}



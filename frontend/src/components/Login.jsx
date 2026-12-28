import { useState } from 'react';
import { api } from '../api.js';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState({ text: '', ok: false });
  const [busy, setBusy] = useState(false);

  const signIn = async (e) => {
    e?.preventDefault();
    setBusy(true);
    try {
      const data = await api('/login', { method: 'POST', body: { username, password } });
      onLogin({ token: data.token, username: data.username });
    } catch (err) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setBusy(false);
    }
  };

  const register = async () => {
    setBusy(true);
    try {
      await api('/register', { method: 'POST', body: { username, password } });
      setMsg({ text: 'Account created. You can sign in now.', ok: true });
    } catch (err) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="brand big">
        <span className="brand-dot" />
        Streamflix
      </div>
      <form className="login-box" onSubmit={signIn}>
        <h2>Sign in</h2>
        <input
          data-testid="login-username"
          placeholder="Username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          data-testid="login-password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" data-testid="login-btn" className="btn-primary" disabled={busy}>
          Sign in
        </button>
        <button type="button" data-testid="register-btn" className="btn-ghost" onClick={register} disabled={busy}>
          New here? Create an account
        </button>
        <p data-testid="auth-msg" className={msg.ok ? 'msg ok' : 'msg'}>
          {msg.text}
        </p>
      </form>
    </div>
  );
}

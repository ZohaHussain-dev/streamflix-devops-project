import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Poster from '../components/Poster.jsx';
import { SHOWCASE, usePageTitle } from '../catalogue.js';
import { useStore } from '../store.jsx';

const MIN_LENGTH = 4; // the backend has the same rule

const COPY = {
  signin: { title: 'Sign in', button: 'Sign in', busy: 'Signing in', ask: 'New here?', link: 'Create an account', to: '/signup', testid: 'login-btn' },
  signup: { title: 'Create your account', button: 'Create account', busy: 'Creating your account', ask: 'Already have an account?', link: 'Sign in', to: '/signin', testid: 'register-btn' },
};

function problemWith(isNew, username, password) {
  if (!username) return 'Enter a username.';
  if (!password) return 'Enter a password.';
  if (isNew && password.length < MIN_LENGTH) return `Use at least ${MIN_LENGTH} characters for the password.`;
  return '';
}

export default function Auth({ mode }) {
  const { signIn, signUp } = useStore();
  const { state } = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isNew = mode === 'signup';
  const copy = COPY[mode];
  usePageTitle(copy.title);

  const submit = async (e) => {
    e.preventDefault();
    const name = username.trim();
    const problem = problemWith(isNew, name, password);
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      await (isNew ? signUp(name, password) : signIn(name, password)); // success opens the movies page
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <form className="auth-form" onSubmit={submit} noValidate>
        <h1>{copy.title}</h1>
        <label htmlFor="username">Username</label>
        <input id="username" data-testid="login-username" autoComplete="username" autoCapitalize="none" maxLength={50} value={username} onChange={(e) => setUsername(e.target.value)} />
        <label htmlFor="password">Password</label>
        <div className="password">
          <input id="password" data-testid="login-password" type={visible ? 'text' : 'password'} autoComplete={isNew ? 'new-password' : 'current-password'} aria-describedby="auth-help" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? 'Hide' : 'Show'}</button>
        </div>
        <p id="auth-help" className="help">{isNew && `At least ${MIN_LENGTH} characters.`}</p>
        <p className="form-error" role="alert" data-testid="auth-msg">{error}</p>
        <button type="submit" className="btn btn-main" data-testid={copy.testid} disabled={busy}>{busy ? copy.busy : copy.button}</button>
        <p className="switch">{copy.ask} <Link to={copy.to} state={state}>{copy.link}</Link></p>
      </form>
      <div className="auth-art" aria-hidden="true">
        {SHOWCASE.slice(0, 6).map((m) => <Poster key={m.id} movie={m} />)}
      </div>
    </section>
  );
}

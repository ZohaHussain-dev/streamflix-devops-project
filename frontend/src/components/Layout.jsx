import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../store.jsx';

function Brand({ to }) {
  return (
    <Link to={to} className="brand">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M3 9c5-6 9 4 14-1s8-3 12 0v5c-5-4-8-2-12 1S9 9 3 15Z" />
        <path d="M3 20c5-6 9 4 14-1s8-3 12 0v5c-5-4-8-2-12 1S9 20 3 26Z" opacity=".55" />
      </svg>
      <span>Streamflix</span>
    </Link>
  );
}

function MemberLinks({ username, count }) {
  return (
    <>
      <NavLink to="/home" data-testid="nav-home">Home</NavLink>
      <NavLink to="/browse" data-testid="nav-browse">Browse</NavLink>
      <NavLink to="/mylist" data-testid="nav-mylist">
        My List <span className="count">{count}</span>
      </NavLink>
      <NavLink to="/profile" data-testid="nav-profile" className="nav-profile">
        <span className="avatar" aria-hidden="true">{username.charAt(0).toUpperCase()}</span>
        <span data-testid="welcome">{username}</span>
      </NavLink>
    </>
  );
}

function GuestLinks() {
  return (
    <>
      <NavLink to="/about">How it&rsquo;s built</NavLink>
      <NavLink to="/signin" data-testid="nav-signin">Sign in</NavLink>
      <Link to="/signup" className="btn btn-main btn-small" data-testid="nav-signup">Create account</Link>
    </>
  );
}

export default function Layout() {
  const { session, myList, notice } = useStore();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <header className="topbar">
        <Brand to={session ? '/home' : '/'} />
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="menu" className={open ? 'menu open' : 'menu'} aria-label="Main">
          {session ? <MemberLinks username={session.username} count={myList.length} /> : <GuestLinks />}
        </nav>
      </header>
      <main id="content">
        <Outlet />
      </main>
      <footer className="footer">
        <p>Streamflix is a DevOps semester project. The titles are made up and the posters are drawn by code.</p>
        <Link to="/about">How it&rsquo;s built</Link>
      </footer>
      <output className={notice ? 'toast show' : 'toast'} data-testid="toast">{notice}</output>
    </>
  );
}

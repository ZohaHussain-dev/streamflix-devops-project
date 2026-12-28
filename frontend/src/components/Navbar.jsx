export default function Navbar({ username, view, setView, query, setQuery, onLogout, listCount }) {
  return (
    <nav className="navbar">
      <div className="nav-left">
        <span className="brand">
          <span className="brand-dot" />
          Streamflix
        </span>
        <button
          data-testid="nav-home"
          className={view === 'home' ? 'nav-link active' : 'nav-link'}
          onClick={() => setView('home')}
        >
          Home
        </button>
        <button
          data-testid="nav-mylist"
          className={view === 'mylist' ? 'nav-link active' : 'nav-link'}
          onClick={() => setView('mylist')}
        >
          My List <span className="count">{listCount}</span>
        </button>
      </div>
      <div className="nav-right">
        <input
          data-testid="search-input"
          className="search"
          placeholder="Search titles"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setView('home');
          }}
        />
        <span data-testid="welcome" className="welcome">
          {username}
        </span>
        <button data-testid="logout-btn" className="btn-ghost small" onClick={onLogout}>
          Sign out
        </button>
      </div>
    </nav>
  );
}

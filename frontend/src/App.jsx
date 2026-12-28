import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import Login from './components/Login.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import MovieRow from './components/MovieRow.jsx';
import MovieModal from './components/MovieModal.jsx';
import MovieCard from './components/MovieCard.jsx';

function readSession() {
  try {
    return JSON.parse(localStorage.getItem('streamflix-session')) || null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(readSession);
  const [view, setView] = useState('home'); // home | mylist
  const [movies, setMovies] = useState([]);
  const [myList, setMyList] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  const token = session?.token;

  const logout = useCallback(() => {
    localStorage.removeItem('streamflix-session');
    setSession(null);
    setMovies([]);
    setMyList([]);
    setView('home');
  }, []);

  const call = useCallback(
    async (path, opts = {}) => {
      try {
        return await api(path, { ...opts, token });
      } catch (e) {
        if (e.status === 401) logout();
        throw e;
      }
    },
    [token, logout],
  );

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const q = query ? `?q=${encodeURIComponent(query)}` : '';
      const [all, mine] = await Promise.all([call('/movies' + q), call('/mylist')]);
      setMovies(all);
      setMyList(mine);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [token, query, call]);

  useEffect(() => {
    load();
  }, [load]);

  const onLogin = (s) => {
    localStorage.setItem('streamflix-session', JSON.stringify(s));
    setSession(s);
  };

  const toggleList = async (movie) => {
    if (movie.in_list) await call(`/mylist/${movie.id}`, { method: 'DELETE' });
    else await call(`/mylist/${movie.id}`, { method: 'POST' });
    setSelected({ ...movie, in_list: !movie.in_list });
    await load();
  };

  if (!session) return <Login onLogin={onLogin} />;

  const genres = [...new Set(movies.map((m) => m.genre))];
  const featured = movies[0];

  return (
    <div className="app">
      <Navbar
        username={session.username}
        view={view}
        setView={setView}
        query={query}
        setQuery={setQuery}
        onLogout={logout}
        listCount={myList.length}
      />
      {error && <p className="msg">{error}</p>}

      {view === 'home' && (
        <>
          {!query && featured && <Hero movie={featured} onOpen={setSelected} />}
          <main data-testid="browse">
            {query && (
              <h2 className="row-title" data-testid="search-title">
                Results for “{query}”
              </h2>
            )}
            {genres.map((g) => (
              <MovieRow key={g} title={g} movies={movies.filter((m) => m.genre === g)} onOpen={setSelected} />
            ))}
            {movies.length === 0 && <p className="empty">No titles found.</p>}
          </main>
        </>
      )}

      {view === 'mylist' && (
        <main data-testid="mylist">
          <h2 className="row-title">My List</h2>
          {myList.length === 0 ? (
            <p className="empty" data-testid="mylist-empty">
              Your list is empty. Open a title and choose “Add to My List”.
            </p>
          ) : (
            <div className="grid">
              {myList.map((m) => (
                <MovieCard key={m.id} movie={m} onOpen={setSelected} />
              ))}
            </div>
          )}
        </main>
      )}

      {selected && <MovieModal movie={selected} onClose={() => setSelected(null)} onToggle={toggleList} />}
      <footer className="footer">Streamflix — DevOps semester project. Posters are generated placeholders.</footer>
    </div>
  );
}

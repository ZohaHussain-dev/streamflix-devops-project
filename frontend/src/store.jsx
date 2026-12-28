import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

// Everything several pages share: who is signed in, the movies and My List.
const Store = createContext(null);
export const useStore = () => useContext(Store);

const KEY = 'streamflix-session';

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export function StoreProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const [movies, setMovies] = useState([]);
  const [myList, setMyList] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [notice, setNotice] = useState('');
  const token = session?.token;

  const signOut = useCallback(() => {
    localStorage.removeItem(KEY);
    setSession(null);
    setMovies([]);
    setMyList([]);
    setStatus('loading');
  }, []);

  const signIn = useCallback(async (username, password) => {
    const data = await api('/login', { method: 'POST', body: { username, password } });
    const next = { token: data.token, username: data.username };
    localStorage.setItem(KEY, JSON.stringify(next));
    setSession(next);
  }, []);

  const signUp = useCallback(
    async (username, password) => {
      await api('/register', { method: 'POST', body: { username, password } });
      await signIn(username, password);
    },
    [signIn],
  );

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const [all, mine] = await Promise.all([api('/movies', { token }), api('/mylist', { token })]);
      setMovies(all);
      setMyList(mine);
      setStatus('ready');
    } catch (e) {
      if (e.status === 401) signOut();
      else setStatus('error');
    }
  }, [token, signOut]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleList = useCallback(
    async (movie) => {
      try {
        await api(`/mylist/${movie.id}`, { method: movie.in_list ? 'DELETE' : 'POST', token });
        setNotice(movie.in_list ? `${movie.title} removed from My List` : `${movie.title} added to My List`);
        await load();
      } catch (e) {
        if (e.status === 401) signOut();
        else setNotice('That did not work. Please try again.');
      }
    },
    [token, load, signOut],
  );

  // The small message at the bottom goes away by itself
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  const value = useMemo(
    () => ({ session, movies, myList, status, notice, signIn, signUp, signOut, toggleList, load }),
    [session, movies, myList, status, notice, signIn, signUp, signOut, toggleList, load],
  );
  return <Store.Provider value={value}>{children}</Store.Provider>;
}

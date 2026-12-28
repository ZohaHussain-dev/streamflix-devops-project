import { Link } from 'react-router-dom';
import { GENRES, runtime, usePageTitle } from '../catalogue.js';
import { useStore } from '../store.jsx';

export default function Profile() {
  const { session, myList, signOut } = useStore();
  usePageTitle('Profile');
  const total = myList.reduce((sum, m) => sum + m.duration_min, 0);
  const genres = GENRES.map((name) => ({ name, count: myList.filter((m) => m.genre === name).length }));
  const most = Math.max(1, ...genres.map((g) => g.count));
  return (
    <div className="page profile">
      <div className="profile-head">
        <span className="avatar big" aria-hidden="true">{session.username.charAt(0).toUpperCase()}</span>
        <h1 data-testid="profile-name">{session.username}</h1>
      </div>
      <dl className="fact-list">
        <div><dt>Saved titles</dt><dd data-testid="profile-count">{myList.length}</dd></div>
        <div><dt>Time to watch</dt><dd>{runtime(total)}</dd></div>
      </dl>
      <h2>What you save</h2>
      <ul className="bars">
        {genres.map((g) => (
          <li key={g.name}>
            <Link to={`/browse?genre=${encodeURIComponent(g.name)}`}>{g.name}</Link>
            <span className="bar"><span style={{ width: `${(g.count / most) * 100}%` }} /></span>
            <span>{g.count}</span>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-line" data-testid="logout-btn" onClick={signOut}>Sign out</button>
    </div>
  );
}

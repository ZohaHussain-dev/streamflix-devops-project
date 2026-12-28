import { Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard.jsx';
import { runtime, usePageTitle } from '../catalogue.js';
import { useStore } from '../store.jsx';

export default function MyList() {
  const { myList } = useStore();
  usePageTitle('My List');
  const total = myList.reduce((sum, m) => sum + m.duration_min, 0);
  return (
    <div className="page" data-testid="mylist">
      <h1>My List</h1>
      {myList.length === 0 ? (
        <div className="empty" data-testid="mylist-empty">
          <h2>Nothing saved yet</h2>
          <p>Open a title and choose &ldquo;Add to My List&rdquo;. It will show up here.</p>
          <Link to="/browse" className="btn btn-main">Browse titles</Link>
        </div>
      ) : (
        <>
          <p className="result-count">{runtime(total)} to watch</p>
          <div className="grid">{myList.map((m) => <MovieCard key={m.id} movie={m} />)}</div>
        </>
      )}
    </div>
  );
}

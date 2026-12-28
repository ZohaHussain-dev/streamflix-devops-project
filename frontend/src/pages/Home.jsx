import { Link } from 'react-router-dom';
import ListButton from '../components/ListButton.jsx';
import MovieRow from '../components/MovieRow.jsx';
import Poster from '../components/Poster.jsx';
import { GENRES, runtime, usePageTitle } from '../catalogue.js';
import { useStore } from '../store.jsx';

export default function Home() {
  const { movies, myList } = useStore();
  usePageTitle('Home');
  const [featured] = movies; // the backend sorts by rating
  const newest = [...movies].sort((a, b) => b.year - a.year).slice(0, 8);
  const short = movies.filter((m) => m.duration_min <= 100);

  return (
    <div data-testid="browse">
      {featured && (
        <section className="feature" data-testid="hero">
          <Poster movie={featured} />
          <div className="feature-copy">
            <p className="kicker">Highest rated right now, {featured.rating} out of 10</p>
            <h1>{featured.title}</h1>
            <p>{featured.description}</p>
            <p className="facts">{featured.genre}, {featured.year}, {runtime(featured.duration_min)}</p>
            <div className="actions">
              <Link to={`/title/${featured.id}`} className="btn btn-main">See details</Link>
              <ListButton movie={featured} />
            </div>
          </div>
        </section>
      )}
      <div className="page shelves">
        <MovieRow title="From My List" movies={myList} link="/mylist" />
        <MovieRow title="Newest" movies={newest} link="/browse?sort=newest" />
        <MovieRow title="Under 100 minutes" movies={short} link="/browse?sort=shortest" />
        {GENRES.map((g) => (
          <MovieRow key={g} title={g} movies={movies.filter((m) => m.genre === g)} link={`/browse?genre=${encodeURIComponent(g)}`} />
        ))}
      </div>
    </div>
  );
}

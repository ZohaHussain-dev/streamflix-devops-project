import { Link } from 'react-router-dom';
import MovieCard from './MovieCard.jsx';

export default function MovieRow({ title, movies, link }) {
  if (movies.length === 0) return null;
  return (
    <section className="shelf" data-testid="genre-row">
      <div className="shelf-head">
        <h2>{title}</h2>
        {link && <Link to={link} aria-label={`See all ${title}`}>See all</Link>}
      </div>
      <div className="row">
        {movies.map((m) => <MovieCard key={m.id} movie={m} />)}
      </div>
    </section>
  );
}

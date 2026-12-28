import { Link } from 'react-router-dom';
import Poster from './Poster.jsx';
import { runtime } from '../catalogue.js';

export default function MovieCard({ movie }) {
  return (
    <Link to={`/title/${movie.id}`} className="card" data-testid="movie-card">
      <span className="card-art">
        <Poster movie={movie} />
        {movie.in_list && <span className="saved">Saved</span>}
      </span>
      <span className="c-title">{movie.title}</span>
      <span className="c-meta">{movie.year}, {runtime(movie.duration_min)}</span>
    </Link>
  );
}

import { posterStyle } from '../api.js';

export default function MovieCard({ movie, onOpen }) {
  return (
    <button type="button" className="card" data-testid="movie-card" style={posterStyle(movie.id)} onClick={() => onOpen(movie)}>
      {movie.in_list && <span className="badge">In My List</span>}
      <span className="c-title">{movie.title}</span>
      <span className="c-meta">
        {movie.year} • ★ {movie.rating}
      </span>
    </button>
  );
}

import { posterStyle } from '../api.js';

export default function MovieCard({ movie, onOpen }) {
  return (
    <div className="card" data-testid="movie-card" style={posterStyle(movie.id)} onClick={() => onOpen(movie)}>
      {movie.in_list && <span className="badge">In My List</span>}
      <div className="c-title">{movie.title}</div>
      <div className="c-meta">
        {movie.year} • ★ {movie.rating}
      </div>
    </div>
  );
}

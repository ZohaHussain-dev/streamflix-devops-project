import { posterStyle } from '../api.js';

export default function MovieModal({ movie, onClose, onToggle }) {
  return (
    <div className="modal" data-testid="modal">
      <button type="button" className="modal-backdrop" onClick={onClose} aria-label="Close details" />
      <div className="modal-box">
        <button data-testid="modal-close" className="modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <div className="modal-poster" style={posterStyle(movie.id)} />
        <div className="modal-body">
          <h2 data-testid="modal-title">{movie.title}</h2>
          <p className="meta">
            {movie.year} • {movie.genre} • {movie.duration_min} min • ★ {movie.rating}
          </p>
          <p>{movie.description}</p>
          <button data-testid="add-to-list-btn" className={movie.in_list ? 'btn-ghost' : 'btn-primary'} onClick={() => onToggle(movie)}>
            {movie.in_list ? '✓ Remove from My List' : '+ Add to My List'}
          </button>
        </div>
      </div>
    </div>
  );
}

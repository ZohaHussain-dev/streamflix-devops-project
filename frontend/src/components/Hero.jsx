import { posterStyle } from '../api.js';

export default function Hero({ movie, onOpen }) {
  return (
    <header className="hero" style={posterStyle(movie.id)} data-testid="hero">
      <div className="hero-shade">
        <span className="tag">Featured</span>
        <h1>{movie.title}</h1>
        <p>{movie.description}</p>
        <div className="btns">
          <button className="btn-primary" onClick={() => onOpen(movie)}>
            More info
          </button>
        </div>
      </div>
    </header>
  );
}

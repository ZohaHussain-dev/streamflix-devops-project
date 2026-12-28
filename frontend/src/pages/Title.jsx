import { Link, useParams } from 'react-router-dom';
import ListButton from '../components/ListButton.jsx';
import MovieRow from '../components/MovieRow.jsx';
import Poster from '../components/Poster.jsx';
import NotFound from './NotFound.jsx';
import { runtime, usePageTitle } from '../catalogue.js';
import { useStore } from '../store.jsx';

export default function Title() {
  const { id } = useParams();
  const { movies } = useStore();
  const movie = movies.find((m) => String(m.id) === id);
  usePageTitle(movie?.title);
  if (!movie) return <NotFound />;
  const similar = movies.filter((m) => m.genre === movie.genre && m.id !== movie.id);

  return (
    <article className="page">
      <div className="title-page">
        <div className="title-art"><Poster movie={movie} /></div>
        <div>
          <Link to={`/browse?genre=${encodeURIComponent(movie.genre)}`} className="genre-link">{movie.genre}</Link>
          <h1 data-testid="title-heading">{movie.title}</h1>
          <p className="lead">{movie.description}</p>
          <dl className="fact-list">
            <div><dt>Rating</dt><dd>{movie.rating} out of 10</dd></div>
            <div><dt>Year</dt><dd>{movie.year}</dd></div>
            <div><dt>Length</dt><dd>{runtime(movie.duration_min)}</dd></div>
          </dl>
          <ListButton movie={movie} />
        </div>
      </div>
      <MovieRow title={`More ${movie.genre}`} movies={similar} link={`/browse?genre=${encodeURIComponent(movie.genre)}`} />
    </article>
  );
}

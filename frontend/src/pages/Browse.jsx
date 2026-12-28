import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard.jsx';
import { GENRES, usePageTitle } from '../catalogue.js';
import { useStore } from '../store.jsx';

const SORTS = {
  rating: { label: 'Highest rated', by: (a, b) => b.rating - a.rating },
  newest: { label: 'Newest', by: (a, b) => b.year - a.year },
  shortest: { label: 'Shortest', by: (a, b) => a.duration_min - b.duration_min },
  title: { label: 'A to Z', by: (a, b) => a.title.localeCompare(b.title) },
};

export default function Browse() {
  const { movies } = useStore();
  const [params, setParams] = useSearchParams(); // filters live in the address, so they can be shared
  usePageTitle('Browse');
  const genre = params.get('genre') || '';
  const q = params.get('q') || '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'rating';

  const change = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  };

  const words = q.trim().toLowerCase();
  const found = movies
    .filter((m) => (genre ? m.genre === genre : true))
    .filter((m) => `${m.title} ${m.description}`.toLowerCase().includes(words))
    .sort(SORTS[sort].by);

  return (
    <div className="page">
      <h1>Browse</h1>
      <div className="filters">
        <div className="field grow">
          <label htmlFor="search">Search</label>
          <input id="search" type="search" data-testid="search-input" placeholder="Title or story" value={q} onChange={(e) => change('q', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="sort">Sort by</label>
          <select id="sort" data-testid="sort" value={sort} onChange={(e) => change('sort', e.target.value)}>
            {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
          </select>
        </div>
      </div>
      <fieldset className="chips">
        <legend className="sr-only">Genre</legend>
        {['', ...GENRES].map((g) => (
          <button type="button" key={g || 'all'} aria-pressed={genre === g} data-testid={`genre-${g || 'all'}`} onClick={() => change('genre', g)}>{g || 'All'}</button>
        ))}
      </fieldset>
      <output className="result-count" data-testid="result-count">{found.length === 1 ? '1 title' : `${found.length} titles`}</output>
      {found.length > 0 ? (
        <div className="grid" data-testid="results">{found.map((m) => <MovieCard key={m.id} movie={m} />)}</div>
      ) : (
        <div className="empty">
          <h2>Nothing matches that</h2>
          <p>Try a shorter word, or look in every genre.</p>
          <button type="button" className="btn btn-line" onClick={() => setParams({})}>Clear filters</button>
        </div>
      )}
    </div>
  );
}

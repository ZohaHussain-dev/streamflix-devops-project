import { useStore } from '../store.jsx';

export function Loading() {
  return (
    <output className="page state">
      <span className="spinner" aria-hidden="true" />
      Loading your movies
    </output>
  );
}

export function LoadError() {
  const { load } = useStore();
  return (
    <section className="page state">
      <h1>We can&rsquo;t reach the movies right now</h1>
      <p>Check your connection and try again.</p>
      <button type="button" className="btn btn-main" onClick={load}>Try again</button>
    </section>
  );
}

import { Link } from 'react-router-dom';
import Poster from '../components/Poster.jsx';
import { GENRES, SHOWCASE, usePageTitle } from '../catalogue.js';

export default function Landing() {
  usePageTitle('');
  return (
    <>
      <section className="landing-hero">
        <div className="landing-copy">
          <h1>Find tonight&rsquo;s movie before the popcorn is ready.</h1>
          <p>Twenty original titles in six genres. Browse, read what each one is about, and keep the good ones in your list.</p>
          <div className="actions">
            <Link to="/signup" className="btn btn-main" data-testid="hero-signup">Create account</Link>
            <Link to="/signin" className="btn btn-line">Sign in</Link>
          </div>
        </div>
        <div className="wall" aria-hidden="true">
          {SHOWCASE.map((m) => (
            <figure key={m.id}>
              <Poster movie={m} />
              <figcaption>{m.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section className="landing-genres">
        <h2>Six moods to choose from</h2>
        <ul>
          {GENRES.map((g, n) => (
            <li key={g}>
              <Poster movie={{ id: n + 2, genre: g }} />
              <span>{g}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="landing-end">
        <h2>Your list is waiting.</h2>
        <p>All you need is a username and a password.</p>
        <Link to="/signup" className="btn btn-dark">Create account</Link>
      </section>
    </>
  );
}

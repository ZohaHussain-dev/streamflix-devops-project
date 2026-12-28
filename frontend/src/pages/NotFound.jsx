import { Link } from 'react-router-dom';
import { usePageTitle } from '../catalogue.js';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <section className="page state" data-testid="not-found">
      <h1>This reel is missing</h1>
      <p>The page you asked for doesn&rsquo;t exist.</p>
      <Link to="/" className="btn btn-main">Go to the start</Link>
    </section>
  );
}

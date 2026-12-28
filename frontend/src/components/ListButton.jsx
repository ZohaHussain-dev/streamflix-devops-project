import { useState } from 'react';
import { useStore } from '../store.jsx';

export default function ListButton({ movie }) {
  const { toggleList } = useStore();
  const [busy, setBusy] = useState(false);
  const click = async () => {
    setBusy(true);
    await toggleList(movie);
    setBusy(false);
  };
  return (
    <button type="button" className={movie.in_list ? 'btn btn-line' : 'btn btn-main'} data-testid="add-to-list-btn" onClick={click} disabled={busy}>
      {movie.in_list ? 'Remove from My List' : 'Add to My List'}
    </button>
  );
}

import { useEffect } from 'react';

export const GENRES = ['Action', 'Sci-Fi', 'Drama', 'Comedy', 'Thriller', 'Animation'];

// Shown on the public pages, where the movie list from the backend is not available
export const SHOWCASE = [
  { id: 5, title: 'Orbit of Echoes', genre: 'Sci-Fi' },
  { id: 9, title: 'Paper Lanterns', genre: 'Drama' },
  { id: 1, title: 'Iron Horizon', genre: 'Action' },
  { id: 19, title: 'Sky Garden', genre: 'Animation' },
  { id: 18, title: 'Cipher Room', genre: 'Thriller' },
  { id: 15, title: 'The Office Plant', genre: 'Comedy' },
  { id: 8, title: 'Parallel Avenue', genre: 'Sci-Fi' },
  { id: 11, title: 'Saltwater Letters', genre: 'Drama' },
];

export function runtime(minutes) {
  const h = Math.floor(minutes / 60);
  return h ? `${h} h ${minutes % 60} min` : `${minutes} min`;
}

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Streamflix` : 'Streamflix';
  }, [title]);
}

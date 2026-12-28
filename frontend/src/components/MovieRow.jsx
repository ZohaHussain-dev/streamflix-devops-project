import MovieCard from './MovieCard.jsx';

export default function MovieRow({ title, movies, onOpen }) {
  return (
    <section data-testid="genre-row">
      <h2 className="row-title">{title}</h2>
      <div className="row">
        {movies.map((m) => (
          <MovieCard key={m.id} movie={m} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

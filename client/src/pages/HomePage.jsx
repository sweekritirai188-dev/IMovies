import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';

const HomePage = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All');

  useEffect(() => {
    api
      .get('/movies')
      .then((res) => setMovies(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load movies. Make sure the backend server is running.'))
      .finally(() => setLoading(false));
  }, []);

  const genres = useMemo(() => {
    const set = new Set(['All']);
    movies.forEach((m) => m.genre?.forEach((g) => set.add(g)));
    return Array.from(set);
  }, [movies]);

  const filtered = useMemo(
    () =>
      movies.filter((m) => {
        const matchesSearch = m.title.toLowerCase().includes(search.trim().toLowerCase());
        const matchesGenre = genre === 'All' || m.genre?.includes(genre);
        return matchesSearch && matchesGenre;
      }),
    [movies, search, genre]
  );

  const featured = useMemo(
    () => movies.find((m) => m.status === 'now_showing') || movies[0],
    [movies]
  );
  const nowShowing = filtered.filter((m) => m.status === 'now_showing');
  const comingSoon = filtered.filter((m) => m.status === 'coming_soon');

  if (loading) return <LoadingSpinner text="Loading movies..." />;

  return (
    <div className="container py-4">
      {error && (
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      {/* Hero Banner */}
      {featured && (
        <section
          className="hero-banner p-4 p-md-5 d-flex align-items-end mb-5"
          style={{
            backgroundImage: `url(${featured.backdropUrl || featured.posterUrl})`,
          }}
        >
          <div className="hero-overlay"></div>
          <div className="hero-content">
            <span className="badge bg-danger mb-3 px-3 py-2">Featured &bull; Now Showing</span>
            <h1 className="display-5 fw-bold text-white mb-2">{featured.title}</h1>
            <div className="d-flex flex-wrap gap-3 text-light small mb-3 opacity-75">
              <span>
                <i className="bi bi-star-fill text-warning me-1"></i>
                {Number(featured.rating).toFixed(1)} / 10
              </span>
              <span>{featured.genre?.join(' • ')}</span>
              <span>{featured.duration} min</span>
              <span>{featured.certificate}</span>
            </div>
            <p className="text-light opacity-75 mb-4">{featured.description}</p>
            <Link to={`/movies/${featured._id}`} className="btn btn-imv btn-lg px-4">
              <i className="bi bi-ticket-perforated me-2"></i>Book Showtime
            </Link>
          </div>
        </section>
      )}

      {/* Search & Genre Filters */}
      <div className="imv-panel p-3 mb-4 d-flex flex-column flex-md-row gap-3 align-items-md-center justify-content-between">
        <div className="input-group" style={{ maxWidth: '380px' }}>
          <span className="input-group-text bg-dark border-secondary text-secondary">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control bg-dark border-secondary text-light"
            placeholder="Search movies by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="d-flex flex-wrap gap-2">
          {genres.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenre(g)}
              className={`btn btn-sm rounded-pill px-3 ${
                genre === g ? 'btn-imv' : 'btn-outline-secondary text-light'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Now Showing */}
      <section className="mb-5">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h4 fw-bold mb-0">
            <i className="bi bi-fire text-danger me-2"></i>Now Showing
          </h2>
          <span className="text-secondary small">{nowShowing.length} title(s)</span>
        </div>
        {nowShowing.length === 0 ? (
          <div className="imv-panel p-4 text-center text-secondary">
            No currently showing movies match your filter.
          </div>
        ) : (
          <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4">
            {nowShowing.map((movie) => (
              <div className="col" key={movie._id}>
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Coming Soon */}
      {comingSoon.length > 0 && (
        <section>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="h4 fw-bold mb-0">
              <i className="bi bi-calendar-event text-warning me-2"></i>Coming Soon
            </h2>
            <span className="text-secondary small">{comingSoon.length} title(s)</span>
          </div>
          <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4">
            {comingSoon.map((movie) => (
              <div className="col" key={movie._id}>
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;

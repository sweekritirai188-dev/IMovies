import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';

const PAGE_SIZE = 8;

const HomePage = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All');
  const [language, setLanguage] = useState('All');
  const [page, setPage] = useState(1);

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

  const languages = useMemo(() => {
    const set = new Set(['All']);
    movies.forEach((m) => {
      if (m.language) set.add(m.language);
    });
    return Array.from(set);
  }, [movies]);

  const filtered = useMemo(
    () =>
      movies.filter((m) => {
        const matchesSearch = m.title.toLowerCase().includes(search.trim().toLowerCase());
        const matchesGenre = genre === 'All' || m.genre?.includes(genre);
        const matchesLanguage = language === 'All' || m.language === language;
        return matchesSearch && matchesGenre && matchesLanguage;
      }),
    [movies, search, genre, language]
  );

  const featured = useMemo(
    () => movies.find((m) => m.status === 'now_showing') || movies[0],
    [movies]
  );
  const nowShowing = filtered.filter((m) => m.status === 'now_showing');
  const totalPages = Math.max(1, Math.ceil(nowShowing.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedNowShowing = nowShowing.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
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

      {/* Search, Genre & Language Filters */}
      <div className="imv-panel p-3 mb-4 d-flex flex-column gap-3">
        <div className="d-flex flex-column flex-md-row gap-3 align-items-md-center justify-content-between">
          <div className="input-group" style={{ maxWidth: '380px' }}>
            <span className="input-group-text bg-dark border-secondary text-secondary">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control bg-dark border-secondary text-light"
              placeholder="Search movies by title..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="d-flex align-items-center gap-2">
            <label className="small text-secondary text-nowrap">Language:</label>
            <select
              className="form-select form-select-sm bg-dark border-secondary text-light"
              style={{ minWidth: '140px' }}
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                setPage(1);
              }}
            >
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {genres.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGenre(g);
                setPage(1);
              }}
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
        {pagedNowShowing.length === 0 ? (
          <div className="imv-panel p-4 text-center text-secondary">
            No currently showing movies match your filter.
          </div>
        ) : (
          <>
            <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4">
              {pagedNowShowing.map((movie) => (
                <div className="col" key={movie._id}>
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="d-flex justify-content-center align-items-center gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span className="small text-secondary">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </>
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

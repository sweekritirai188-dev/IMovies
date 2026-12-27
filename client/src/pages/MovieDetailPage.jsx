import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const MovieDetailPage = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get(`/movies/${id}`), api.get(`/showtimes?movieId=${id}`)])
      .then(([movieRes, stRes]) => {
        setMovie(movieRes.data);
        setShowtimes(stRes.data);
        const firstDate = stRes.data[0]?.date || '';
        setSelectedDate(firstDate);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load movie details'))
      .finally(() => setLoading(false));
  }, [id]);

  const availableDates = useMemo(
    () => Array.from(new Set(showtimes.map((s) => s.date))).sort(),
    [showtimes]
  );

  const groupedByTheater = useMemo(() => {
    const filtered = showtimes.filter((s) => s.date === selectedDate);
    const map = {};
    filtered.forEach((s) => {
      const tId = s.theater?._id;
      if (!tId) return;
      if (!map[tId]) {
        map[tId] = { theater: s.theater, slots: [] };
      }
      map[tId].slots.push(s);
    });
    return Object.values(map);
  }, [showtimes, selectedDate]);

  if (loading) return <LoadingSpinner text="Loading movie & showtimes..." />;
  if (error || !movie) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Movie not found'}</div>
        <Link to="/" className="btn btn-outline-light btn-sm">
          &larr; Back to Movies
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <Link to="/" className="btn btn-outline-secondary btn-sm mb-3">
        <i className="bi bi-arrow-left me-1"></i>Back to Movies
      </Link>

      {/* Movie Info Hero */}
      <div className="imv-panel p-4 mb-4">
        <div className="row g-4 align-items-center">
          <div className="col-md-4 col-lg-3">
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="img-fluid rounded-3 w-100 shadow"
              style={{ aspectRatio: '2/3', objectFit: 'cover' }}
            />
          </div>
          <div className="col-md-8 col-lg-9">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span className={`badge ${movie.status === 'now_showing' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                {movie.status === 'now_showing' ? 'Now Showing' : 'Coming Soon'}
              </span>
              <span className="badge bg-secondary">{movie.certificate}</span>
              <span className="badge bg-dark border border-secondary">{movie.language}</span>
            </div>
            <h1 className="display-6 fw-bold text-white mb-2">{movie.title}</h1>
            <div className="d-flex flex-wrap gap-4 text-secondary small mb-3">
              <span>
                <i className="bi bi-star-fill text-warning me-1"></i>
                <strong className="text-light">{Number(movie.rating).toFixed(1)}</strong> / 10
              </span>
              <span>
                <i className="bi bi-clock me-1"></i>
                {movie.duration} mins
              </span>
              <span>
                <i className="bi bi-calendar3 me-1"></i>
                {new Date(movie.releaseDate).toLocaleDateString()}
              </span>
            </div>
            <p className="text-light opacity-75 mb-3">{movie.description}</p>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {movie.genre?.map((g) => (
                <span key={g} className="badge rounded-pill bg-secondary-subtle text-light px-3 py-2">
                  {g}
                </span>
              ))}
            </div>
            {movie.director && (
              <p className="small text-secondary mb-1">
                <strong className="text-light">Director:</strong> {movie.director}
              </p>
            )}
            {movie.cast?.length > 0 && (
              <p className="small text-secondary mb-0">
                <strong className="text-light">Cast:</strong> {movie.cast.join(', ')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Showtimes Selection */}
      <div className="imv-panel p-4">
        <h2 className="h5 fw-bold mb-3">
          <i className="bi bi-ticket-perforated text-danger me-2"></i>Select Date &amp; Showtime
        </h2>

        {availableDates.length === 0 ? (
          <p className="text-secondary mb-0">
            No showtimes scheduled yet for this title. Check back soon!
          </p>
        ) : (
          <>
            <div className="d-flex flex-wrap gap-2 mb-4">
              {availableDates.map((date) => {
                const d = new Date(`${date}T00:00:00`);
                return (
                  <button
                    key={date}
                    type="button"
                    onClick={() => setSelectedDate(date)}
                    className={`btn px-3 py-2 ${
                      selectedDate === date ? 'btn-imv' : 'btn-outline-secondary text-light'
                    }`}
                  >
                    <div className="small text-uppercase opacity-75">
                      {d.toLocaleDateString(undefined, { weekday: 'short' })}
                    </div>
                    <div className="fw-bold">
                      {d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="d-flex flex-column gap-3">
              {groupedByTheater.map(({ theater, slots }) => (
                <div
                  key={theater._id}
                  className="p-3 rounded-3 border border-secondary-subtle bg-dark bg-opacity-50"
                >
                  <div className="d-flex flex-column flex-md-row justify-content-between gap-2 mb-3">
                    <div>
                      <h3 className="h6 fw-bold mb-1 text-light">{theater.name}</h3>
                      <p className="small text-secondary mb-0">
                        <i className="bi bi-geo-alt me-1"></i>
                        {theater.location}, {theater.city}
                      </p>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-2">
                    {slots.map((slot) => {
                      const available = slot.totalSeats - (slot.bookedSeats?.length || 0);
                      const isLow = available <= 15;
                      return (
                        <Link
                          key={slot._id}
                          to={`/showtimes/${slot._id}/book`}
                          className={`btn btn-outline-light px-3 py-2 text-start ${
                            available === 0 ? 'disabled opacity-50' : ''
                          }`}
                        >
                          <div className="fw-bold">{slot.time}</div>
                          <div className={`small ${isLow ? 'text-warning' : 'text-success'}`}>
                            {slot.screen} &bull; {available} seats left
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MovieDetailPage;

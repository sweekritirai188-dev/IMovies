import React, { useEffect, useState } from 'react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminPage = () => {
  const [movies, setMovies] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [newMovie, setNewMovie] = useState({
    title: '',
    description: '',
    genre: 'Action, Drama',
    language: 'English',
    duration: 120,
    rating: 8.0,
    certificate: 'PG-13',
    releaseDate: new Date().toISOString().split('T')[0],
    posterUrl: '',
    status: 'now_showing',
  });

  const [newShowtime, setNewShowtime] = useState({
    movie: '',
    theater: '',
    screen: 'Screen 1',
    date: new Date().toISOString().split('T')[0],
    time: '07:00 PM',
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get('/movies'), api.get('/theaters'), api.get('/bookings')])
      .then(([mRes, tRes, bRes]) => {
        setMovies(mRes.data);
        setTheaters(tRes.data);
        setBookings(bRes.data);
        if (mRes.data[0] && !newShowtime.movie) {
          setNewShowtime((s) => ({ ...s, movie: mRes.data[0]._id }));
        }
        if (tRes.data[0] && !newShowtime.theater) {
          setNewShowtime((s) => ({ ...s, theater: tRes.data[0]._id }));
        }
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load admin data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddMovie = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.post('/movies', {
        ...newMovie,
        genre: newMovie.genre
          .split(',')
          .map((g) => g.trim())
          .filter(Boolean),
        duration: Number(newMovie.duration),
        rating: Number(newMovie.rating),
      });
      setMessage('Movie added successfully!');
      setNewMovie({
        title: '',
        description: '',
        genre: 'Action, Drama',
        language: 'English',
        duration: 120,
        rating: 8.0,
        certificate: 'PG-13',
        releaseDate: new Date().toISOString().split('T')[0],
        posterUrl: '',
        status: 'now_showing',
      });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add movie');
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm('Delete this movie and all its showtimes?')) return;
    try {
      await api.delete(`/movies/${id}`);
      setMovies((prev) => prev.filter((m) => m._id !== id));
      setMessage('Movie deleted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleAddShowtime = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.post('/showtimes', newShowtime);
      setMessage('Showtime created successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create showtime');
    }
  };

  if (loading) return <LoadingSpinner text="Loading admin dashboard..." />;

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);

  return (
    <div className="container py-4">
      <h1 className="h3 fw-bold mb-4">
        <i className="bi bi-speedometer2 text-danger me-2"></i>Admin Dashboard
      </h1>

      {message && <div className="alert alert-success py-2 small">{message}</div>}
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="imv-panel p-3">
            <div className="small text-secondary">Total Movies</div>
            <div className="fs-3 fw-bold">{movies.length}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="imv-panel p-3">
            <div className="small text-secondary">Theaters</div>
            <div className="fs-3 fw-bold">{theaters.length}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="imv-panel p-3">
            <div className="small text-secondary">Confirmed Bookings</div>
            <div className="fs-3 fw-bold">{confirmedBookings.length}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="imv-panel p-3">
            <div className="small text-secondary">Revenue</div>
            <div className="fs-3 fw-bold text-success">${totalRevenue.toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        {/* Add Movie */}
        <div className="col-lg-7">
          <div className="imv-panel p-4 h-100">
            <h2 className="h5 fw-bold mb-3">Add New Movie</h2>
            <form onSubmit={handleAddMovie} className="row g-2">
              <div className="col-md-6">
                <input
                  className="form-control form-control-sm bg-dark border-secondary text-light"
                  placeholder="Title"
                  required
                  value={newMovie.title}
                  onChange={(e) => setNewMovie({ ...newMovie, title: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <input
                  className="form-control form-control-sm bg-dark border-secondary text-light"
                  placeholder="Genres (comma separated)"
                  required
                  value={newMovie.genre}
                  onChange={(e) => setNewMovie({ ...newMovie, genre: e.target.value })}
                />
              </div>
              <div className="col-12">
                <input
                  className="form-control form-control-sm bg-dark border-secondary text-light"
                  placeholder="Poster Image URL"
                  required
                  value={newMovie.posterUrl}
                  onChange={(e) => setNewMovie({ ...newMovie, posterUrl: e.target.value })}
                />
              </div>
              <div className="col-12">
                <textarea
                  className="form-control form-control-sm bg-dark border-secondary text-light"
                  placeholder="Description"
                  rows="2"
                  required
                  value={newMovie.description}
                  onChange={(e) => setNewMovie({ ...newMovie, description: e.target.value })}
                />
              </div>
              <div className="col-4">
                <input
                  type="number"
                  className="form-control form-control-sm bg-dark border-secondary text-light"
                  placeholder="Minutes"
                  required
                  value={newMovie.duration}
                  onChange={(e) => setNewMovie({ ...newMovie, duration: e.target.value })}
                />
              </div>
              <div className="col-4">
                <input
                  type="number"
                  step="0.1"
                  max="10"
                  min="0"
                  className="form-control form-control-sm bg-dark border-secondary text-light"
                  placeholder="Rating"
                  value={newMovie.rating}
                  onChange={(e) => setNewMovie({ ...newMovie, rating: e.target.value })}
                />
              </div>
              <div className="col-4">
                <select
                  className="form-select form-select-sm bg-dark border-secondary text-light"
                  value={newMovie.status}
                  onChange={(e) => setNewMovie({ ...newMovie, status: e.target.value })}
                >
                  <option value="now_showing">Now Showing</option>
                  <option value="coming_soon">Coming Soon</option>
                </select>
              </div>
              <div className="col-12 mt-2">
                <button type="submit" className="btn btn-imv btn-sm px-4">
                  Add Movie
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Add Showtime */}
        <div className="col-lg-5">
          <div className="imv-panel p-4 h-100">
            <h2 className="h5 fw-bold mb-3">Schedule Showtime</h2>
            <form onSubmit={handleAddShowtime} className="d-flex flex-column gap-2">
              <select
                className="form-select form-select-sm bg-dark border-secondary text-light"
                value={newShowtime.movie}
                onChange={(e) => setNewShowtime({ ...newShowtime, movie: e.target.value })}
                required
              >
                {movies.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.title}
                  </option>
                ))}
              </select>
              <select
                className="form-select form-select-sm bg-dark border-secondary text-light"
                value={newShowtime.theater}
                onChange={(e) => setNewShowtime({ ...newShowtime, theater: e.target.value })}
                required
              >
                {theaters.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                className="form-control form-control-sm bg-dark border-secondary text-light"
                value={newShowtime.date}
                onChange={(e) => setNewShowtime({ ...newShowtime, date: e.target.value })}
                required
              />
              <input
                className="form-control form-control-sm bg-dark border-secondary text-light"
                placeholder="Time (e.g. 07:00 PM)"
                value={newShowtime.time}
                onChange={(e) => setNewShowtime({ ...newShowtime, time: e.target.value })}
                required
              />
              <input
                className="form-control form-control-sm bg-dark border-secondary text-light"
                placeholder="Screen (e.g. Screen 1)"
                value={newShowtime.screen}
                onChange={(e) => setNewShowtime({ ...newShowtime, screen: e.target.value })}
                required
              />
              <button type="submit" className="btn btn-imv btn-sm mt-2">
                Create Showtime
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Movie Catalog Table */}
      <div className="imv-panel p-4 mb-4">
        <h2 className="h5 fw-bold mb-3">Movies Catalog</h2>
        <div className="table-responsive">
          <table className="table table-dark table-hover align-middle mb-0 small">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Rating</th>
                <th>Duration</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {movies.map((m) => (
                <tr key={m._id}>
                  <td className="fw-semibold">{m.title}</td>
                  <td>
                    <span className={`badge ${m.status === 'now_showing' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                      {m.status === 'now_showing' ? 'Now Showing' : 'Coming Soon'}
                    </span>
                  </td>
                  <td>{Number(m.rating).toFixed(1)}</td>
                  <td>{m.duration} min</td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDeleteMovie(m._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="imv-panel p-4">
        <h2 className="h5 fw-bold mb-3">All Bookings</h2>
        <div className="table-responsive">
          <table className="table table-dark table-hover align-middle mb-0 small">
            <thead>
              <tr>
                <th>Code</th>
                <th>User</th>
                <th>Movie</th>
                <th>Seats</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="font-monospace">{b.bookingCode}</td>
                  <td>{b.user?.name || 'N/A'}</td>
                  <td>{b.movie?.title || 'N/A'}</td>
                  <td>{b.seats?.join(', ')}</td>
                  <td>${Number(b.totalPrice).toFixed(2)}</td>
                  <td>
                    <span className={`badge ${b.status === 'confirmed' ? 'bg-success' : 'bg-secondary'}`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;

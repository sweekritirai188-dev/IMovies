import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const MyBookingsPage = () => {
  const location = useLocation();
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bookingsRes, notifRes] = await Promise.all([
        api.get('/bookings/my'),
        api.get('/notifications'),
      ]);
      setBookings(bookingsRes.data);
      setNotifications(notifRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking and release your reserved seats?')) return;
    setCancellingId(bookingId);
    try {
      const { data } = await api.put(`/bookings/${bookingId}/cancel`);
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? data : b)));
      toast.info('Booking cancelled and seats released.');
      const notifRes = await api.get('/notifications');
      setNotifications(notifRes.data || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not cancel booking';
      setError(msg);
      toast.error(msg);
    } finally {
      setCancellingId(null);
    }
  };

  const { upcoming, past } = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const up = [];
    const pa = [];
    bookings.forEach((b) => {
      const showDate = b.showtime?.date || '';
      if (b.status === 'confirmed' && showDate >= today) up.push(b);
      else pa.push(b);
    });
    return { upcoming: up, past: pa };
  }, [bookings]);

  const renderBookingCard = (b) => (
    <div className="ticket-card" key={b._id}>
      <div className="row g-0 align-items-stretch">
        <div className="col-md-8 p-4 d-flex gap-3">
          <img
            src={b.movie?.posterUrl}
            alt={b.movie?.title}
            className="rounded-3 d-none d-sm-block"
            style={{ width: '90px', height: '132px', objectFit: 'cover' }}
          />
          <div className="flex-grow-1">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
              <h2 className="h5 fw-bold mb-0 text-light">{b.movie?.title}</h2>
              <span
                className={`badge ${
                  b.status === 'confirmed' ? 'bg-success' : 'bg-secondary'
                }`}
              >
                {b.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
              </span>
              {b.payment?.status && (
                <span className="badge bg-info-subtle text-info border border-info-subtle">
                  Payment: {b.payment.status}
                </span>
              )}
            </div>
            <p className="text-secondary small mb-2">
              <i className="bi bi-geo-alt me-1"></i>
              {b.theater?.name} ({b.showtime?.screen})
            </p>
            <div className="row g-2 small">
              <div className="col-6 col-sm-4">
                <div className="text-secondary">Date</div>
                <div className="fw-semibold text-light">{b.showtime?.date}</div>
              </div>
              <div className="col-6 col-sm-4">
                <div className="text-secondary">Time</div>
                <div className="fw-semibold text-light">{b.showtime?.time}</div>
              </div>
              <div className="col-12 col-sm-4">
                <div className="text-secondary">Seats</div>
                <div className="fw-semibold text-warning">{b.seats?.join(', ')}</div>
              </div>
            </div>
            {b.payment?.transactionId && (
              <div className="text-secondary mt-2" style={{ fontSize: '0.75rem' }}>
                Txn ID: <span className="font-monospace">{b.payment.transactionId}</span> ({b.payment.method?.toUpperCase()})
              </div>
            )}
          </div>
        </div>

        <div className="col-md-4 p-4 ticket-divider d-flex flex-column justify-content-between align-items-md-end">
          <div className="text-md-end mb-3">
            <div className="small text-secondary">Booking Code</div>
            <div className="fs-5 fw-bold font-monospace text-light">{b.bookingCode}</div>
            <div className="fw-bold text-danger mt-1">${Number(b.totalPrice).toFixed(2)}</div>
          </div>

          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-light btn-sm"
              onClick={() => window.print()}
            >
              <i className="bi bi-printer me-1"></i>Print
            </button>
            {b.status === 'confirmed' && (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                disabled={cancellingId === b._id}
                onClick={() => handleCancel(b._id)}
              >
                {cancellingId === b._id ? 'Cancelling...' : 'Cancel'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) return <LoadingSpinner text="Loading your tickets..." />;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 fw-bold mb-0">
          <i className="bi bi-ticket-detailed text-danger me-2"></i>My Bookings
        </h1>
        <Link to="/" className="btn btn-outline-light btn-sm">
          Browse More Movies
        </Link>
      </div>

      {location.state?.justBooked && (
        <div className="alert alert-success">
          <i className="bi bi-check-circle-fill me-2"></i>
          Payment completed and seats confirmed! Present your booking code at the theater entrance.
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {notifications.length > 0 && (
        <div className="imv-panel p-3 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="h6 fw-bold mb-0">
              <i className="bi bi-bell text-warning me-2"></i>Recent Notifications
            </h2>
            <span className="small text-secondary">{notifications.length} total</span>
          </div>
          <div className="d-flex flex-column gap-2">
            {notifications.slice(0, 3).map((n) => (
              <div key={n._id} className="small border-top border-secondary-subtle pt-2">
                <strong className="text-light">{n.title}:</strong>{' '}
                <span className="text-secondary">{n.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="imv-panel p-5 text-center">
          <i className="bi bi-film fs-1 text-secondary mb-3 d-block"></i>
          <h2 className="h5 text-light">No bookings yet</h2>
          <p className="text-secondary mb-3">
            Pick a movie and reserve your favorite seats in seconds.
          </p>
          <Link to="/" className="btn btn-imv px-4">
            Explore Movies
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          <section>
            <h2 className="h5 fw-bold mb-3">Upcoming Bookings ({upcoming.length})</h2>
            {upcoming.length === 0 ? (
              <div className="imv-panel p-3 text-secondary small">No upcoming bookings.</div>
            ) : (
              <div className="d-flex flex-column gap-3">{upcoming.map(renderBookingCard)}</div>
            )}
          </section>

          {past.length > 0 && (
            <section>
              <h2 className="h5 fw-bold mb-3">Past & Cancelled Bookings ({past.length})</h2>
              <div className="d-flex flex-column gap-3">{past.map(renderBookingCard)}</div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;

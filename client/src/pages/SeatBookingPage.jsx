import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  clearBookingState,
  setLastBooking,
  setPaymentMethod,
} from '../store/bookingSlice';
import SeatSelector, { getSeatTier } from '../components/SeatSelector';
import LoadingSpinner from '../components/LoadingSpinner';

const SeatBookingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const paymentMethod = useSelector((state) => state.booking.paymentMethod);

  const [showtime, setShowtime] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [socketLive, setSocketLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');

  const fetchSeats = useCallback(async () => {
    try {
      const { data } = await api.get(`/showtimes/${id}/seats`);
      setBookedSeats(data.bookedSeats || []);
      setLastUpdated(data.updatedAt);
      setSelectedSeats((prev) => prev.filter((s) => !data.bookedSeats.includes(s)));
    } catch {
      // silent refresh failure
    }
  }, [id]);

  useEffect(() => {
    api
      .get(`/showtimes/${id}`)
      .then((res) => {
        setShowtime(res.data);
        setBookedSeats(res.data.bookedSeats || []);
        setLastUpdated(new Date().toISOString());
      })
      .catch((err) => setError(err.response?.data?.message || 'Showtime not found'))
      .finally(() => setLoading(false));
  }, [id]);

  // Real-time seat updates via Socket.io (with polling fallback)
  useEffect(() => {
    const socket = io(import.meta.env.VITE_SOCKET_URL || '/', {
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      setSocketLive(true);
      socket.emit('joinShowtime', id);
    });
    socket.on('disconnect', () => setSocketLive(false));
    socket.on('seatsUpdated', (payload) => {
      if (payload?.showtimeId === id) {
        setBookedSeats(payload.bookedSeats || []);
        setLastUpdated(payload.updatedAt || new Date().toISOString());
        setSelectedSeats((prev) => prev.filter((s) => !(payload.bookedSeats || []).includes(s)));
      }
    });

    const timer = setInterval(fetchSeats, 10000);
    return () => {
      clearInterval(timer);
      socket.emit('leaveShowtime', id);
      socket.disconnect();
    };
  }, [id, fetchSeats]);

  const toggleSeat = (seatId) => {
    setError('');
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) return prev.filter((s) => s !== seatId);
      if (prev.length >= 10) {
        toast.warning('You can select up to 10 seats per booking.');
        return prev;
      }
      return [...prev, seatId].sort();
    });
  };

  const totalPrice = useMemo(() => {
    if (!showtime) return 0;
    return selectedSeats.reduce((sum, seat) => {
      const tier = getSeatTier(seat.charAt(0));
      return sum + Number(showtime.price?.[tier] ?? 12);
    }, 0);
  }, [selectedSeats, showtime]);

  const handleConfirmBooking = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/showtimes/${id}/book` } });
      return;
    }
    if (selectedSeats.length === 0) {
      setError('Please select at least one seat.');
      return;
    }

    setBooking(true);
    setError('');
    try {
      const { data } = await api.post('/bookings', {
        showtimeId: showtime._id,
        seats: selectedSeats,
        paymentMethod,
      });
      dispatch(setLastBooking(data));
      dispatch(clearBookingState());
      toast.success(`Booking confirmed! Code: ${data.bookingCode}`);
      navigate('/my-bookings', { state: { justBooked: true } });
    } catch (err) {
      const msg = err.response?.data?.message || 'Booking failed. Please try again.';
      setError(msg);
      toast.error(msg);
      await fetchSeats();
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading live seat map..." />;
  if (!showtime) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Showtime unavailable'}</div>
        <Link to="/" className="btn btn-outline-light btn-sm">
          &larr; Back to Movies
        </Link>
      </div>
    );
  }

  const availableCount = showtime.totalSeats - bookedSeats.length;

  return (
    <div className="container py-4">
      <Link to={`/movies/${showtime.movie?._id}`} className="btn btn-outline-secondary btn-sm mb-3">
        <i className="bi bi-arrow-left me-1"></i>Change Showtime
      </Link>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="imv-panel p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h1 className="h4 fw-bold mb-1">{showtime.movie?.title}</h1>
                <p className="text-secondary small mb-0">
                  {showtime.theater?.name} &bull; {showtime.screen} &bull; {showtime.date} at{' '}
                  {showtime.time}
                </p>
              </div>
              <div className="text-end">
                <span className="badge bg-success-subtle text-success border border-success-subtle">
                  <i className="bi bi-broadcast me-1"></i>
                  {socketLive ? 'Socket Live' : 'Live'} &bull; {availableCount} seats open
                </span>
                {lastUpdated && (
                  <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                    Synced {new Date(lastUpdated).toLocaleTimeString()}
                  </div>
                )}
              </div>
            </div>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <SeatSelector
              rows={showtime.theater?.rows || 8}
              seatsPerRow={showtime.theater?.seatsPerRow || 10}
              bookedSeats={bookedSeats}
              selectedSeats={selectedSeats}
              price={showtime.price}
              onToggleSeat={toggleSeat}
            />
          </div>
        </div>

        <div className="col-lg-4">
          <div className="imv-panel p-4 position-sticky" style={{ top: '92px' }}>
            <h2 className="h5 fw-bold mb-3">Booking & Payment Summary</h2>

            <div className="d-flex gap-3 mb-3 pb-3 border-bottom border-secondary-subtle">
              <img
                src={showtime.movie?.posterUrl}
                alt={showtime.movie?.title}
                className="rounded-2"
                style={{ width: '64px', height: '92px', objectFit: 'cover' }}
              />
              <div>
                <div className="fw-bold text-light">{showtime.movie?.title}</div>
                <div className="small text-secondary">{showtime.theater?.name}</div>
                <div className="small text-secondary">
                  {showtime.date} &bull; {showtime.time}
                </div>
                <div className="small text-secondary">{showtime.screen}</div>
              </div>
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between small mb-2">
                <span className="text-secondary">Selected Seats ({selectedSeats.length})</span>
                <span className="fw-semibold text-light">
                  {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
                </span>
              </div>
              <div className="d-flex justify-content-between small mb-2">
                <span className="text-secondary">Ticket Subtotal</span>
                <span className="text-light">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between small mb-2">
                <span className="text-secondary">Convenience Fee</span>
                <span className="text-success">Free</span>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small text-secondary mb-1">Payment Method</label>
              <select
                className="form-select form-select-sm bg-dark border-secondary text-light"
                value={paymentMethod}
                onChange={(e) => dispatch(setPaymentMethod(e.target.value))}
              >
                <option value="card">Credit / Debit Card</option>
                <option value="upi">UPI</option>
                <option value="netbanking">Net Banking</option>
                <option value="wallet">Digital Wallet</option>
              </select>
            </div>

            <div className="d-flex justify-content-between align-items-center pt-3 border-top border-secondary-subtle mb-4">
              <span className="fw-bold">Total</span>
              <span className="fs-4 fw-bold text-danger">${totalPrice.toFixed(2)}</span>
            </div>

            <button
              type="button"
              className="btn btn-imv w-100 py-2"
              disabled={booking || selectedSeats.length === 0}
              onClick={handleConfirmBooking}
            >
              {booking ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Processing Payment...
                </>
              ) : user ? (
                <>
                  <i className="bi bi-shield-check me-2"></i>Pay & Confirm Booking
                </>
              ) : (
                <>Sign In to Complete Booking</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatBookingPage;

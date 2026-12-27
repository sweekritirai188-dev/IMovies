const express = require('express');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Showtime = require('../models/Showtime');
const Seat = require('../models/Seat');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

const getSeatTier = (seatId) => {
  const row = seatId.charAt(0).toUpperCase();
  if (row === 'G' || row === 'H') return 'vip';
  if (row === 'D' || row === 'E' || row === 'F') return 'premium';
  return 'regular';
};

const calculateTotalPrice = (seats, priceConfig) =>
  seats.reduce((sum, seat) => {
    const tier = getSeatTier(seat);
    return sum + Number(priceConfig[tier] ?? priceConfig.regular ?? 12);
  }, 0);

const generateBookingCode = () =>
  `IMV-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

const generateTransactionId = () =>
  `TXN-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

const emitSeatsUpdated = (req, showtimeId, bookedSeats, totalSeats) => {
  const io = req.app.get('io');
  if (io) {
    io.to(`showtime:${showtimeId}`).emit('seatsUpdated', {
      showtimeId: String(showtimeId),
      bookedSeats,
      totalSeats,
      availableSeats: totalSeats - bookedSeats.length,
      updatedAt: new Date().toISOString(),
    });
  }
};

// POST /api/bookings (Authenticated)
router.post('/', protect, async (req, res, next) => {
  try {
    const { showtimeId, seats, paymentMethod = 'card' } = req.body;
    if (!showtimeId || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'Showtime and at least one seat are required' });
    }

    const cleanSeats = [...new Set(seats.map((s) => String(s).trim().toUpperCase()))];
    if (cleanSeats.length > 10) {
      return res.status(400).json({ message: 'You can book up to 10 seats per transaction' });
    }

    // Atomic check-and-reserve so concurrent requests cannot double-book the same seat
    const updatedShowtime = await Showtime.findOneAndUpdate(
      {
        _id: showtimeId,
        bookedSeats: { $nin: cleanSeats },
      },
      {
        $addToSet: { bookedSeats: { $each: cleanSeats } },
      },
      { new: true }
    );

    if (!updatedShowtime) {
      const exists = await Showtime.findById(showtimeId).select('bookedSeats');
      if (!exists) {
        return res.status(404).json({ message: 'Showtime not found' });
      }
      const conflicts = cleanSeats.filter((s) => exists.bookedSeats.includes(s));
      return res.status(409).json({
        message: `Selected seat(s) already booked: ${conflicts.join(', ')}`,
        conflicts,
      });
    }

    const totalPrice = calculateTotalPrice(cleanSeats, updatedShowtime.price);
    const bookingCode = generateBookingCode();

    const booking = await Booking.create({
      user: req.user._id,
      showtime: updatedShowtime._id,
      movie: updatedShowtime.movie,
      theater: updatedShowtime.theater,
      seats: cleanSeats,
      totalPrice,
      bookingCode,
      status: 'confirmed',
      paymentStatus: 'completed',
    });

    // Record Payment document
    const payment = await Payment.create({
      booking: booking._id,
      user: req.user._id,
      amount: totalPrice,
      method: ['card', 'upi', 'netbanking', 'wallet'].includes(paymentMethod)
        ? paymentMethod
        : 'card',
      status: 'completed',
      transactionId: generateTransactionId(),
    });
    booking.payment = payment._id;
    await booking.save();

    // Sync Seat collection documents
    const seatOps = cleanSeats.map((seatNumber) => {
      const tier = getSeatTier(seatNumber);
      return {
        updateOne: {
          filter: { showtime: updatedShowtime._id, seatNumber },
          update: {
            $set: {
              tier,
              price: Number(updatedShowtime.price?.[tier] ?? updatedShowtime.price?.regular ?? 12),
              status: 'booked',
            },
          },
          upsert: true,
        },
      };
    });
    await Seat.bulkWrite(seatOps);

    // Create Notification for user
    await Notification.create({
      user: req.user._id,
      title: 'Booking Confirmed',
      message: `Your booking ${bookingCode} for seats ${cleanSeats.join(', ')} ($${totalPrice.toFixed(2)}) is confirmed.`,
      type: 'booking',
    });

    // Broadcast real-time seat update via Socket.io
    emitSeatsUpdated(req, updatedShowtime._id, updatedShowtime.bookedSeats, updatedShowtime.totalSeats);

    const populated = await Booking.findById(booking._id)
      .populate('movie', 'title posterUrl duration certificate language')
      .populate('theater', 'name location city')
      .populate('showtime', 'date time screen price')
      .populate('payment', 'transactionId method status amount');

    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/my (Authenticated)
router.get('/my', protect, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('movie', 'title posterUrl duration certificate language')
      .populate('theater', 'name location city')
      .populate('showtime', 'date time screen')
      .populate('payment', 'transactionId method status amount')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings (Admin - all bookings with optional pagination)
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    let query = Booking.find()
      .populate('user', 'name email')
      .populate('movie', 'title')
      .populate('theater', 'name location')
      .populate('showtime', 'date time screen')
      .populate('payment', 'transactionId method status amount')
      .sort({ createdAt: -1 });

    if (req.query.page || req.query.limit) {
      const pageNum = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
      query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
    }

    const bookings = await query;
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/:id (Owner or Admin)
router.get('/:id', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email')
      .populate('movie', 'title posterUrl duration certificate language')
      .populate('theater', 'name location city')
      .populate('showtime', 'date time screen')
      .populate('payment', 'transactionId method status amount');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    const isOwner = booking.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }
    res.json(booking);
  } catch (err) {
    next(err);
  }
});

// PUT /api/bookings/:id/cancel (Owner or Admin)
router.put('/:id/cancel', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    const isOwner = booking.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    booking.status = 'cancelled';
    booking.paymentStatus = 'refunded';
    await booking.save();

    if (booking.payment) {
      await Payment.findByIdAndUpdate(booking.payment, { $set: { status: 'refunded' } });
    }

    // Release seats back to showtime and Seat collection
    const updatedShowtime = await Showtime.findByIdAndUpdate(
      booking.showtime,
      { $pull: { bookedSeats: { $in: booking.seats } } },
      { new: true }
    );
    await Seat.updateMany(
      { showtime: booking.showtime, seatNumber: { $in: booking.seats } },
      { $set: { status: 'available' } }
    );

    await Notification.create({
      user: booking.user,
      title: 'Booking Cancelled & Refunded',
      message: `Booking ${booking.bookingCode} was cancelled. Seats ${booking.seats.join(', ')} are released and $${Number(booking.totalPrice).toFixed(2)} is refunded.`,
      type: 'cancellation',
    });

    if (updatedShowtime) {
      emitSeatsUpdated(req, updatedShowtime._id, updatedShowtime.bookedSeats, updatedShowtime.totalSeats);
    }

    const populated = await Booking.findById(booking._id)
      .populate('movie', 'title posterUrl duration certificate language')
      .populate('theater', 'name location city')
      .populate('showtime', 'date time screen')
      .populate('payment', 'transactionId method status amount');

    res.json(populated);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

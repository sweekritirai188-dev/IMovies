const express = require('express');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Showtime = require('../models/Showtime');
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

// POST /api/bookings (Authenticated)
router.post('/', protect, async (req, res, next) => {
  try {
    const { showtimeId, seats } = req.body;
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
    const booking = await Booking.create({
      user: req.user._id,
      showtime: updatedShowtime._id,
      movie: updatedShowtime.movie,
      theater: updatedShowtime.theater,
      seats: cleanSeats,
      totalPrice,
      bookingCode: generateBookingCode(),
      status: 'confirmed',
    });

    const populated = await Booking.findById(booking._id)
      .populate('movie', 'title posterUrl duration certificate language')
      .populate('theater', 'name location city')
      .populate('showtime', 'date time screen price');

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
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings (Admin - all bookings)
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('movie', 'title')
      .populate('theater', 'name location')
      .populate('showtime', 'date time screen')
      .sort({ createdAt: -1 });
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
      .populate('showtime', 'date time screen');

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
    await booking.save();

    // Release seats back to showtime
    await Showtime.findByIdAndUpdate(booking.showtime, {
      $pull: { bookedSeats: { $in: booking.seats } },
    });

    const populated = await Booking.findById(booking._id)
      .populate('movie', 'title posterUrl duration certificate language')
      .populate('theater', 'name location city')
      .populate('showtime', 'date time screen');

    res.json(populated);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

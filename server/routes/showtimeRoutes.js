const express = require('express');
const Showtime = require('../models/Showtime');
const Theater = require('../models/Theater');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/showtimes?movieId=&date=
router.get('/', async (req, res, next) => {
  try {
    const { movieId, date } = req.query;
    const filter = {};
    if (movieId) filter.movie = movieId;
    if (date) filter.date = date;

    const showtimes = await Showtime.find(filter)
      .populate('movie', 'title posterUrl duration certificate language')
      .populate('theater', 'name location city rows seatsPerRow')
      .sort({ date: 1, time: 1 });

    res.json(showtimes);
  } catch (err) {
    next(err);
  }
});

// GET /api/showtimes/:id
router.get('/:id', async (req, res, next) => {
  try {
    const showtime = await Showtime.findById(req.params.id)
      .populate('movie')
      .populate('theater');
    if (!showtime) {
      return res.status(404).json({ message: 'Showtime not found' });
    }
    res.json(showtime);
  } catch (err) {
    next(err);
  }
});

// GET /api/showtimes/:id/seats (Real-time availability endpoint)
router.get('/:id/seats', async (req, res, next) => {
  try {
    const showtime = await Showtime.findById(req.params.id)
      .select('bookedSeats totalSeats price theater')
      .populate('theater', 'rows seatsPerRow');
    if (!showtime) {
      return res.status(404).json({ message: 'Showtime not found' });
    }
    res.json({
      showtimeId: showtime._id,
      bookedSeats: showtime.bookedSeats,
      totalSeats: showtime.totalSeats,
      availableSeats: showtime.totalSeats - showtime.bookedSeats.length,
      price: showtime.price,
      rows: showtime.theater?.rows || 8,
      seatsPerRow: showtime.theater?.seatsPerRow || 10,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/showtimes (Admin)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const theater = await Theater.findById(req.body.theater);
    if (!theater) {
      return res.status(404).json({ message: 'Theater not found' });
    }
    const totalSeats = (theater.rows || 8) * (theater.seatsPerRow || 10);
    const showtime = await Showtime.create({
      ...req.body,
      totalSeats,
      bookedSeats: [],
    });
    const populated = await showtime.populate(['movie', 'theater']);
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/showtimes/:id (Admin)
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const showtime = await Showtime.findByIdAndDelete(req.params.id);
    if (!showtime) {
      return res.status(404).json({ message: 'Showtime not found' });
    }
    res.json({ message: 'Showtime deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

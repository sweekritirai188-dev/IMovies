const express = require('express');
const Movie = require('../models/Movie');
const Showtime = require('../models/Showtime');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/movies?search=&genre=&status=
router.get('/', async (req, res, next) => {
  try {
    const { search, genre, status } = req.query;
    const filter = {};

    if (status && ['now_showing', 'coming_soon'].includes(status)) {
      filter.status = status;
    }
    if (genre && genre !== 'All') {
      filter.genre = genre;
    }
    if (search && search.trim()) {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }

    const movies = await Movie.find(filter).sort({ releaseDate: -1 });
    res.json(movies);
  } catch (err) {
    next(err);
  }
});

// GET /api/movies/:id
router.get('/:id', async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    res.json(movie);
  } catch (err) {
    next(err);
  }
});

// POST /api/movies (Admin)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const movie = await Movie.create(req.body);
    res.status(201).json(movie);
  } catch (err) {
    next(err);
  }
});

// PUT /api/movies/:id (Admin)
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    res.json(movie);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/movies/:id (Admin)
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    await Showtime.deleteMany({ movie: req.params.id });
    res.json({ message: 'Movie and associated showtimes deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

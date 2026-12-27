const express = require('express');
const Movie = require('../models/Movie');
const Showtime = require('../models/Showtime');
const Theater = require('../models/Theater');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// GET /api/movies?search=&genre=&language=&status=&city=&theater=&date=&page=&limit=
router.get('/', async (req, res, next) => {
  try {
    const { search, genre, language, status, city, theater, date, page, limit } = req.query;
    const filter = {};

    if (status && ['now_showing', 'coming_soon'].includes(status)) {
      filter.status = status;
    }
    if (genre && genre !== 'All') {
      filter.genre = genre;
    }
    if (language && language !== 'All') {
      filter.language = language;
    }
    if (search && search.trim()) {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }

    // Filter movies that have matching showtimes when city, theater, or date is supplied
    if (city || theater || date) {
      const showtimeFilter = {};
      if (date) showtimeFilter.date = date;
      if (theater) {
        showtimeFilter.theater = theater;
      } else if (city) {
        const theaters = await Theater.find({
          $or: [
            { city: { $regex: city.trim(), $options: 'i' } },
            { location: { $regex: city.trim(), $options: 'i' } },
          ],
        }).select('_id');
        showtimeFilter.theater = { $in: theaters.map((t) => t._id) };
      }
      const movieIds = await Showtime.distinct('movie', showtimeFilter);
      filter._id = { $in: movieIds };
    }

    let query = Movie.find(filter).sort({ releaseDate: -1 });
    if (page || limit) {
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
      query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
    }

    const movies = await query;
    res.json(movies);
  } catch (err) {
    next(err);
  }
});

// POST /api/movies/upload-poster (Admin - multer image upload)
router.post('/upload-poster', protect, adminOnly, upload.single('poster'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file uploaded' });
  }
  const posterUrl = `/uploads/${req.file.filename}`;
  res.status(201).json({ posterUrl, filename: req.file.filename });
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

const express = require('express');
const Theater = require('../models/Theater');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/theaters
router.get('/', async (req, res, next) => {
  try {
    const theaters = await Theater.find().sort({ name: 1 });
    res.json(theaters);
  } catch (err) {
    next(err);
  }
});

// POST /api/theaters (Admin)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const theater = await Theater.create(req.body);
    res.status(201).json(theater);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

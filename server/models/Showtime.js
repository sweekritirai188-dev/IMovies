const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true,
    },
    theater: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theater',
      required: true,
    },
    screen: {
      type: String,
      default: 'Screen 1',
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    time: {
      type: String, // e.g., "07:30 PM"
      required: true,
    },
    price: {
      regular: { type: Number, default: 12 },
      premium: { type: Number, default: 16 },
      vip: { type: Number, default: 22 },
    },
    bookedSeats: {
      type: [String], // e.g., ["A1", "B4"]
      default: [],
    },
    totalSeats: {
      type: Number,
      default: 80,
    },
  },
  { timestamps: true }
);

showtimeSchema.index({ movie: 1, date: 1 });

module.exports = mongoose.model('Showtime', showtimeSchema);

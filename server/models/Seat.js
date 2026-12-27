const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema(
  {
    showtime: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Showtime',
      required: true,
    },
    seatNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    tier: {
      type: String,
      enum: ['regular', 'premium', 'vip'],
      default: 'regular',
    },
    price: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['available', 'booked'],
      default: 'available',
    },
  },
  { timestamps: true }
);

seatSchema.index({ showtime: 1, seatNumber: 1 }, { unique: true });
seatSchema.index({ showtime: 1, status: 1 });

module.exports = mongoose.model('Seat', seatSchema);

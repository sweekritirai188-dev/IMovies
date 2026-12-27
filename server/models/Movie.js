const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    genre: {
      type: [String],
      required: true,
      default: ['Drama'],
    },
    language: {
      type: String,
      default: 'English',
    },
    duration: {
      type: Number, // in minutes
      required: true,
    },
    rating: {
      type: Number,
      min: 0,
      max: 10,
      default: 7.5,
    },
    certificate: {
      type: String,
      default: 'PG-13',
    },
    releaseDate: {
      type: Date,
      required: true,
    },
    posterUrl: {
      type: String,
      required: true,
    },
    backdropUrl: {
      type: String,
      default: '',
    },
    cast: {
      type: [String],
      default: [],
    },
    director: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['now_showing', 'coming_soon'],
      default: 'now_showing',
    },
  },
  { timestamps: true }
);

movieSchema.index({ title: 'text', description: 'text' });
movieSchema.index({ genre: 1, language: 1, status: 1 });
movieSchema.index({ releaseDate: -1 });

module.exports = mongoose.model('Movie', movieSchema);

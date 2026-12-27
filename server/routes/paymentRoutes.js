const express = require('express');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

const generateTransactionId = () =>
  `TXN-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

// POST /api/payments/process (Authenticated)
// Supports mock payment processing with explicit simulateFailure flag for testing
router.post('/process', protect, async (req, res, next) => {
  try {
    const { bookingId, method = 'card', simulateFailure = false } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to pay for this booking' });
    }

    const status = simulateFailure ? 'failed' : 'completed';
    const payment = await Payment.create({
      booking: booking._id,
      user: req.user._id,
      amount: booking.totalPrice,
      method,
      status,
      transactionId: generateTransactionId(),
    });

    booking.payment = payment._id;
    booking.paymentStatus = status;
    await booking.save();

    await Notification.create({
      user: req.user._id,
      title: status === 'completed' ? 'Payment Successful' : 'Payment Failed',
      message:
        status === 'completed'
          ? `Payment of $${Number(booking.totalPrice).toFixed(2)} completed (${payment.transactionId}) for booking ${booking.bookingCode}.`
          : `Payment attempt failed for booking ${booking.bookingCode}. Please retry.`,
      type: 'payment',
    });

    if (status === 'failed') {
      return res.status(402).json({
        message: 'Payment declined. Please try another method.',
        payment,
      });
    }

    res.status(201).json(payment);
  } catch (err) {
    next(err);
  }
});

// GET /api/payments/my (Authenticated)
router.get('/my', protect, async (req, res, next) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate('booking', 'bookingCode seats totalPrice status')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    next(err);
  }
});

// GET /api/payments (Admin)
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const payments = await Payment.find()
      .populate('user', 'name email')
      .populate('booking', 'bookingCode seats totalPrice status')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    res.json(payments);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

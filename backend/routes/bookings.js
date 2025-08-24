const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Room = require('../models/Room');

const router = express.Router();

// Get all bookings
router.get('/', async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      start_date: req.query.start_date,
      end_date: req.query.end_date
    };
    
    const bookings = await Booking.findAll(filters);
    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's bookings
router.get('/my-bookings', async (req, res) => {
  try {
    // For public access, return all bookings or implement user identification differently
    const bookings = await Booking.findAll();
    res.json(bookings);
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get booking by ID
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create booking
router.post('/', [
  body('room_id').isInt({ min: 1 }).withMessage('Valid room ID required'),
  body('start_date').isISO8601().withMessage('Valid start date required'),
  body('end_date').optional().isISO8601().withMessage('Valid end date required'),
  body('total_amount').isFloat({ min: 0 }).withMessage('Valid total amount required'),
  body('user_id').isInt({ min: 1 }).withMessage('Valid user ID required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { room_id, start_date, end_date, total_amount, user_id } = req.body;

    // Check if room exists and is available
    const room = await Room.findById(room_id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (!room.is_available) {
      return res.status(400).json({ message: 'Room is not available' });
    }

    // Create booking
    const bookingData = {
      user_id: user_id,
      room_id,
      booking_date: new Date().toISOString().split('T')[0],
      start_date,
      end_date,
      total_amount,
      status: 'pending'
    };

    const booking = await Booking.create(bookingData);
    res.status(201).json({ message: 'Booking created successfully', booking });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create booking by admin (for specific user)
router.post('/admin', [
  body('user_id').isInt({ min: 1 }).withMessage('Valid user ID required'),
  body('room_id').isInt({ min: 1 }).withMessage('Valid room ID required'),
  body('start_date').isISO8601().withMessage('Valid start date required'),
  body('end_date').optional().isISO8601().withMessage('Valid end date required'),
  body('total_amount').isFloat({ min: 0 }).withMessage('Valid total amount required'),
  body('status').optional().isIn(['pending', 'confirmed', 'cancelled', 'completed']).withMessage('Valid status required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { user_id, room_id, start_date, end_date, total_amount, status, checkoutDate } = req.body;

    // Check if room exists
    const room = await Room.findById(room_id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Create admin booking (bypasses availability check for admin)
    const bookingData = {
      user_id,
      room_id,
      booking_date: new Date().toISOString().split('T')[0],
      start_date,
      end_date,
      total_amount,
      status: status || 'confirmed',
      created_by_admin: 1 // Default admin ID for public access
    };

    const booking = await Booking.createAdminBooking(bookingData);
    res.status(201).json({ message: 'Booking created successfully by admin', booking });
  } catch (error) {
    console.error('Admin create booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update booking status
router.patch('/:id/status', [
  body('status').isIn(['pending', 'confirmed', 'cancelled', 'completed']).withMessage('Valid status required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    await Booking.updateStatus(req.params.id, req.body.status);
    res.json({ message: 'Booking status updated successfully' });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel booking
router.delete('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    await Booking.updateStatus(req.params.id, 'cancelled');
    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

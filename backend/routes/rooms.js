const express = require('express');
const { body, validationResult } = require('express-validator');
const Room = require('../models/Room');

const router = express.Router();

// Get all rooms - make public for demo purposes
router.get('/', async (req, res) => {
  try {
    const filters = {
      is_available: req.query.is_available !== undefined ? req.query.is_available === 'true' : undefined,
      room_type: req.query.room_type,
      floor: req.query.floor ? parseInt(req.query.floor) : undefined,
      building: req.query.building,
      block: req.query.block,
      status: req.query.status
    };

    const rooms = await Room.findAll(filters);
    res.json(rooms);
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get available rooms - make public for demo purposes
router.get('/available', async (req, res) => {
  try {
    const rooms = await Room.getAvailableRooms();
    res.json(rooms);
  } catch (error) {
    console.error('Get available rooms error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get room by ID - make public for demo purposes
router.get('/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.json(room);
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create room
router.post('/', [
  body('room_number').trim().isLength({ min: 1 }).withMessage('Room number is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('room_type').isIn(['single', 'double', 'triple', 'dormitory', 'store', 'blocked']).withMessage('Valid room type required'),
  body('price_per_month').optional().isFloat({ min: 0 }).withMessage('Valid price required'),
  body('floor').optional().isInt({ min: 0 }).withMessage('Floor must be a non-negative integer'),
  body('building').optional().trim().isLength({ min: 1 }).withMessage('Building name is required if provided'),
  body('block').isIn(['A', 'B', 'C']).withMessage('Valid block is required'),
  body('status').isIn(Room.STATUSES).withMessage('Valid status is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Set default values for optional fields
    const roomData = {
      ...req.body,
      price_per_month: req.body.price_per_month || 0,
      floor: req.body.floor || 1,
      building: req.body.building || 'Hostel',
      amenities: req.body.amenities || '',
      status: req.body.status || 'vacant'
    };

    const room = await Room.create(roomData);
    res.status(201).json({ message: 'Room created successfully', room });
  } catch (error) {
    console.error('Create room error:', error);
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(400).json({ message: 'Room number already exists' });
    } else {
      res.status(500).json({ message: 'Server error: ' + error.message });
    }
  }
});

// Update room
router.put('/:id', [
  body('room_number').optional().trim().isLength({ min: 1 }).withMessage('Room number is required'),
  body('capacity').optional().isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('room_type').optional().isIn(['single', 'double', 'triple', 'dormitory', 'store', 'blocked']).withMessage('Valid room type required'),
  body('price_per_month').optional().isFloat({ min: 0 }).withMessage('Valid price required'),
  body('floor').optional().isInt({ min: 0 }).withMessage('Floor must be a non-negative integer'),
  body('building').optional().trim().isLength({ min: 1 }).withMessage('Building name is required if provided')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const updatedRoom = await Room.update(req.params.id, req.body);
    res.json({ message: 'Room updated successfully', updatedRoom });
  } catch (error) {
    console.error('Update room error:', error);
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(400).json({ message: 'Room number already exists' });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
});

// Delete room
router.delete('/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    await Room.delete(req.params.id);
    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update room status
router.patch('/:id/status', [
  body('status').isIn(Room.STATUSES).withMessage('Valid status is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const result = await Room.updateStatus(req.params.id, req.body.status);
    if (result.changes === 0) {
      return res.status(400).json({ message: 'Failed to update room status' });
    }

    // Get the updated room to return in response
    const updatedRoom = await Room.findById(req.params.id);
    res.json({ 
      message: 'Room status updated successfully', 
      room: updatedRoom 
    });
  } catch (error) {
    console.error('Update room status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

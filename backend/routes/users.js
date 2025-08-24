const express = require('express');
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Booking = require('../models/Booking');

const router = express.Router();

// Create user
router.post('/', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('role').isIn(['student', 'warden', 'admin']).withMessage('Valid role required'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
  body('enrollment_number').optional().isLength({ min: 3 }).withMessage('Enrollment number must be at least 3 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, role, phone, address, enrollment_number, room_number } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Check if enrollment number exists (for students)
    if (role === 'student' && enrollment_number) {
      const existingEnrollment = await User.findByEnrollmentNumber(enrollment_number);
      if (existingEnrollment) {
        return res.status(400).json({ message: 'Enrollment number already exists' });
      }
    }

    // Generate a temporary password (can be changed by user later)
    const tempPassword = Math.random().toString(36).slice(-8);
    
    // Hash password
    const hashedPassword = await bcrypt.hash(tempPassword, 10);
    
    // Create user with hashed password
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      phone,
      address,
      enrollment_number,
      room_number
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        tempPassword: tempPassword // Send temp password for admin reference
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users
router.get('/', async (req, res) => {
  try {
    const { role } = req.query;
    const users = await User.findAll(role);
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user
router.put('/:id', [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
  body('enrollment_number').optional().isLength({ min: 3 }).withMessage('Enrollment number must be at least 3 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updatedUser = await User.update(req.params.id, req.body);
    res.json({ message: 'User updated successfully', updatedUser });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.delete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete all trainees
router.delete('/all', async (req, res) => {
  try {
    const trainees = await User.findAll('student');
    const deletePromises = trainees.map(async (trainee) => {
      // Delete all bookings for this user
      await Booking.deleteByUserId(trainee.id);
      // Delete the user
      return User.delete(trainee.id);
    });

    await Promise.all(deletePromises);
    res.json({ message: 'All trainee data deleted successfully' });
  } catch (error) {
    console.error('Delete all trainees error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify user
router.patch('/:id/verify', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.verifyUser(req.params.id);
    res.json({ message: 'User verified successfully' });
  } catch (error) {
    console.error('Verify user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

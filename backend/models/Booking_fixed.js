const { getDatabase } = require('../config/database');
const Room = require('./Room'); // Import Room model

class Booking {
  static async create(bookingData) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO bookings (user_id, room_id, booking_date, start_date, end_date, status, total_amount) 
                   VALUES (?, ?, ?, ?, ?, ?, ?)`;
      db.run(sql, [
        bookingData.user_id,
        bookingData.room_id,
        bookingData.booking_date,
        bookingData.start_date,
        bookingData.end_date,
        bookingData.status || 'pending',
        bookingData.total_amount
      ], async function(err) {
        if (err) reject(err);
        else {
          // Update room status after booking creation
          try {
            await Room.updateRoomStatusIfNoBookings(bookingData.room_id);
          } catch (error) {
            console.error('Error updating room status:', error);
          }
          resolve({ id: this.lastID, ...bookingData });
        }
      });
    });
  }

  static async findByUserId(userId) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `SELECT b.*, r.room_number, r.room_type, u.name as user_name 
                   FROM bookings b 
                   JOIN rooms r ON b.room_id = r.id 
                   JOIN users u ON b.user_id = u.id 
                   WHERE b.user_id = ? ORDER BY b.created_at DESC`;
      db.all(sql, [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static async findAll(filters = {}) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      let sql = `SELECT b.*, r.room_number, r.room_type, u.name as user_name, u.email 
                 FROM bookings b 
                 JOIN rooms r ON b.room_id = r.id 
                 JOIN users u ON b.user_id = u.id WHERE 1=1`;
      let params = [];

      if (filters.status) {
        sql += ' AND b.status = ?';
        params.push(filters.status);
      }

      if (filters.start_date) {
        sql += ' AND b.start_date >= ?';
        params.push(filters.start_date);
      }

      if (filters.end_date) {
        sql += ' AND b.end_date <= ?';
        params.push(filters.end_date);
      }

      sql += ' ORDER BY b.created_at DESC';

      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static async updateStatus(id, status) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = 'UPDATE bookings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
      db.run(sql, [status, id], function(err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  }

  static async findById(id) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `SELECT b.*, r.room_number, r.room_type, u.name as user_name, u.email 
                   FROM bookings b 
                   JOIN rooms r ON b.room_id = r.id 
                   JOIN users u ON b.user_id = u.id 
                   WHERE b.id = ?`;
      db.get(sql, [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  // Create booking by admin (bypasses some user validations)
  static async createAdminBooking(bookingData) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO bookings (user_id, room_id, booking_date, start_date, end_date, status, total_amount, created_by_admin) 
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
      db.run(sql, [
        bookingData.user_id,
        bookingData.room_id,
        bookingData.booking_date || new Date().toISOString().split('T')[0],
        bookingData.start_date,
        bookingData.end_date,
        bookingData.status || 'confirmed',
        bookingData.total_amount,
        bookingData.created_by_admin || 1
      ], async function(err) {
        if (err) {
          console.error('Database error in createAdminBooking:', err);
          reject(err);
        } else {
          // Update room status after admin booking creation
          try {
            await Room.updateRoomStatusIfNoBookings(bookingData.room_id);
          } catch (error) {
            console.error('Error updating room status:', error);
          }
          resolve({ id: this.lastID, ...bookingData });
        }
      });
    });
  }

  // Delete all bookings by user ID
  static async deleteByUserId(userId) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM bookings WHERE user_id = ?';
      db.run(sql, [userId], function(err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  }
}

module.exports = Booking;

const { getDatabase } = require('../config/database');

class Room {
  static STATUSES = ['vacant', 'occupied', 'blocked', 'store', 'gym', 'dormitory', 'staff', 'maintenance'];
  
  static async create(roomData) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO rooms (room_number, capacity, room_type, price_per_month, amenities, floor, building, block, status) 
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      db.run(sql, [
        roomData.room_number,
        roomData.capacity,
        roomData.room_type,
        roomData.price_per_month || 0,
        roomData.amenities || null,
        roomData.floor || 1,
        roomData.building || 'Hostel',
        roomData.block || 'A',
        roomData.status || 'vacant'
      ], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, ...roomData });
      });
    });
  }
  
  static async findAll(filters = {}) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      let sql = 'SELECT * FROM rooms WHERE 1=1';
      let params = [];

      if (filters.status) {
        sql += ' AND status = ?';
        params.push(filters.status);
      }

      if (filters.room_type) {
        sql += ' AND room_type = ?';
        params.push(filters.room_type);
      }

      if (filters.floor) {
        sql += ' AND floor = ?';
        params.push(filters.floor);
      }

      if (filters.building) {
        sql += ' AND building = ?';
        params.push(filters.building);
      }

      if (filters.block) {
        sql += ' AND block = ?';
        params.push(filters.block);
      }

      sql += ' ORDER BY CAST(room_number AS INTEGER)';

      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
  
  static async findById(id) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM rooms WHERE id = ?';
      db.get(sql, [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
  
  static async update(id, roomData) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `UPDATE rooms SET room_number = ?, capacity = ?, room_type = ?, 
                   price_per_month = ?, amenities = ?, floor = ?, building = ?, 
                   block = ?, status = ?, is_available = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
      
      // Use provided is_available if available, otherwise calculate based on status
      let isAvailable;
      if (roomData.is_available !== undefined) {
        // Convert boolean to integer for SQLite
        isAvailable = roomData.is_available ? 1 : 0;
      } else {
        // Calculate based on status if not provided
        isAvailable = roomData.status === 'occupied' ? 0 : 1;
      }
      
      db.run(sql, [
        roomData.room_number,
        roomData.capacity,
        roomData.room_type,
        roomData.price_per_month,
        roomData.amenities,
        roomData.floor,
        roomData.building,
        roomData.block,
        roomData.status,
        isAvailable,
        id
      ], function(err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  }
  
  static async updateStatus(id, status) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const isAvailable = status === 'occupied' ? 0 : 1;
      const sql = 'UPDATE rooms SET status = ?, is_available = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
      db.run(sql, [status, isAvailable, id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ changes: this.changes });
        }
      });
    });
  }
  
  static async updateRoomStatusIfNoBookings(id) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT COUNT(*) as active_bookings 
        FROM bookings 
        WHERE room_id = ? AND status IN ('pending', 'confirmed')
      `;
      db.get(sql, [id], async (err, result) => {
        if (err) {
          reject(err);
        } else {
          if (result.active_bookings === 0) {
            // No active bookings, set room to vacant
            await Room.updateStatus(id, 'vacant');
          } else {
            // Active bookings exist, set room to occupied
            await Room.updateStatus(id, 'occupied');
          }
          resolve();
        }
      });
    });
  }
  
  static async delete(id) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM rooms WHERE id = ?';
      db.run(sql, [id], function(err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  }
  
  static async getAvailableRooms() {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM rooms WHERE status = 'vacant' ORDER BY room_number`;
      db.all(sql, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
  
  static async getOccupiedRooms() {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM rooms WHERE status = 'occupied' ORDER BY room_number`;
      db.all(sql, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
  
  static async getRoomsByBlock(block) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM rooms WHERE block = ? ORDER BY CAST(room_number AS INTEGER)';
      db.all(sql, [block], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
  
  static async getRoomStats() {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          status,
          COUNT(*) as count
        FROM rooms 
        GROUP BY status
      `;
      db.all(sql, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
}

module.exports = Room;

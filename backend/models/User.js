const { getDatabase } = require('../config/database');

class User {
  static async create(userData) {
    const db = getDatabase();
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO users (name, email, password, role, phone, address, enrollment_number, room_number, designation, division, training_under, emergency_contact_name, emergency_contact_number, emergency_contact_relation) 
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      db.run(sql, [
        userData.name,
        userData.email,
        userData.password,
        userData.role,
        userData.phone,
        userData.address,
        userData.enrollment_number,
        userData.room_number,
        userData.designation,
        userData.division,
        userData.training_under,
        userData.emergency_contact_name,
        userData.emergency_contact_number,
        userData.emergency_contact_relation
      ], function(err) {
        if (err) {
          console.error('Error creating user:', err);
          reject(err);
        } else {
          resolve({ id: this.lastID, ...userData });
        }
      });
    });
  }

  // ... (rest of the methods remain unchanged)
}

module.exports = User;

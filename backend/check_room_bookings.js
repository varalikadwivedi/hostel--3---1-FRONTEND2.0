const { initializeDatabase, getDatabase } = require('./config/database');

async function checkRoomBookings(roomId) {
  const db = getDatabase();
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM bookings WHERE room_id = ? AND status IN ("pending", "confirmed")';
    db.all(sql, [roomId], (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

async function main() {
  try {
    await initializeDatabase();
    const roomId = 3; // Change this to the room ID you want to check
    const bookings = await checkRoomBookings(roomId);
    console.log(`Bookings for room ID ${roomId}:`, bookings);
  } catch (error) {
    console.error('Error checking room bookings:', error);
  }
}

main();

const { initializeDatabase } = require('./config/database');
const Room = require('./models/Room');

async function verifyRoomStatus() {
  try {
    console.log('Initializing database connection...');
    await initializeDatabase();
    
    console.log('Getting current room statistics...');
    const stats = await Room.getRoomStats();
    
    console.log('\n=== Current Room Status Statistics ===');
    stats.forEach(stat => {
      console.log(`${stat.status}: ${stat.count} rooms`);
    });
    
    // Also check if there are any occupied rooms left
    const occupiedRooms = await Room.getOccupiedRooms();
    console.log(`\nOccupied rooms remaining: ${occupiedRooms.length}`);
    
    if (occupiedRooms.length === 0) {
      console.log('✅ All rooms have been successfully set to vacant!');
    } else {
      console.log('❌ Some rooms are still occupied:');
      occupiedRooms.forEach(room => {
        console.log(`  - Room ${room.room_number} (ID: ${room.id})`);
      });
    }
    
  } catch (error) {
    console.error('Error verifying room status:', error);
  }
}

// Run the function if this script is executed directly
if (require.main === module) {
  verifyRoomStatus()
    .then(() => {
      console.log('Verification completed.');
      process.exit(0);
    })
    .catch(error => {
      console.error('Verification failed:', error);
      process.exit(1);
    });
}

module.exports = { verifyRoomStatus };

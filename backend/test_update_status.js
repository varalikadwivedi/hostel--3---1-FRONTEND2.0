const { initializeDatabase } = require('./config/database');
const Room = require('./models/Room');

async function testUpdateStatus() {
  try {
    // Initialize the database
    await initializeDatabase();
    
    console.log('Testing Room.updateStatus method...');
    
    // Test updating room status to occupied
    const roomId = 3; // Use the room ID from the test
    const result = await Room.updateStatus(roomId, 'occupied');
    
    console.log('Update result:', result);
    
    // Check the updated room
    const updatedRoom = await Room.findById(roomId);
    console.log('Updated room:', updatedRoom);
    
    if (updatedRoom.status === 'occupied' && updatedRoom.is_available === 0) {
      console.log('✅ SUCCESS: Room status and is_available updated correctly');
    } else {
      console.log('❌ FAILED: Room status or is_available not updated correctly');
      console.log(`Expected: status=occupied, is_available=0`);
      console.log(`Actual: status=${updatedRoom.status}, is_available=${updatedRoom.is_available}`);
    }
    
  } catch (error) {
    console.error('Error testing updateStatus:', error);
  }
}

testUpdateStatus();

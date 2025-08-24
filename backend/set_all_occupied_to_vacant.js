const { initializeDatabase } = require('./config/database');
const Room = require('./models/Room');

async function setAllOccupiedToVacant() {
  try {
    console.log('Initializing database connection...');
    await initializeDatabase();
    
    console.log('Fetching all occupied rooms...');
    const occupiedRooms = await Room.getOccupiedRooms();
    
    console.log(`Found ${occupiedRooms.length} occupied rooms`);
    
    if (occupiedRooms.length === 0) {
      console.log('No occupied rooms found. Nothing to update.');
      return;
    }
    
    console.log('Updating occupied rooms to vacant status...');
    let successCount = 0;
    let errorCount = 0;
    
    for (const room of occupiedRooms) {
      try {
        console.log(`Updating room ${room.room_number} (ID: ${room.id}) from ${room.status} to vacant...`);
        const result = await Room.updateStatus(room.id, 'vacant');
        
        if (result.changes > 0) {
          console.log(`✅ Successfully updated room ${room.room_number}`);
          successCount++;
        } else {
          console.log(`❌ Failed to update room ${room.room_number}`);
          errorCount++;
        }
      } catch (error) {
        console.error(`❌ Error updating room ${room.room_number}:`, error.message);
        errorCount++;
      }
    }
    
    console.log('\n=== Update Summary ===');
    console.log(`Total occupied rooms found: ${occupiedRooms.length}`);
    console.log(`Successfully updated: ${successCount}`);
    console.log(`Failed to update: ${errorCount}`);
    
    if (successCount > 0) {
      console.log('\n✅ Bulk update completed successfully!');
    } else {
      console.log('\n❌ No rooms were updated successfully.');
    }
    
  } catch (error) {
    console.error('❌ Error in bulk update process:', error.message);
    process.exit(1);
  }
}

// Run the function if this script is executed directly
if (require.main === module) {
  setAllOccupiedToVacant()
    .then(() => {
      console.log('Script execution completed.');
      process.exit(0);
    })
    .catch(error => {
      console.error('Script execution failed:', error);
      process.exit(1);
    });
}

module.exports = { setAllOccupiedToVacant };

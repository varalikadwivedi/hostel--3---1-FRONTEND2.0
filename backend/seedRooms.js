const { getDatabase } = require('./config/database');
const Room = require('./models/Room');

async function seedRooms() {
  console.log('Starting room seeding...');
  
  const rooms = [];
  
  // Block A: 1-43 (Single rooms with some 4-bed rooms)
  for (let i = 1; i <= 43; i++) {
    let status = 'vacant';
    let type = 'single';
    let capacity = 1;
    
    // Add some 4-bed rooms in Block A
    if ([5, 15, 25, 35].includes(i)) {
      type = 'quad';
      capacity = 4;
    }
    
    if (i === 2) { status = 'store'; type = 'store'; capacity = 0; }
    else if ([3, 9, 10, 20, 29, 31, 32].includes(i)) { status = 'blocked'; type = 'blocked'; capacity = 0; }
    
    rooms.push({
      room_number: i.toString(),
      capacity,
      room_type: type,
      price_per_month: capacity * 1000, // Price based on capacity
      block: 'A',
      status,
      building: 'Hostel A',
      floor: 1
    });
  }
  
  // Block B: 44-86 (Triple rooms with some 4-bed rooms)
  for (let i = 44; i <= 86; i++) {
    let status = 'vacant';
    let type = 'triple';
    let capacity = 3;
    
    // Add some 4-bed rooms in Block B
    if ([50, 60, 70, 80].includes(i)) {
      type = 'quad';
      capacity = 4;
    }
    
    if (i === 49) { status = 'store'; type = 'store'; capacity = 0; }
    else if ([53, 54, 62, 63, 64, 74, 86].includes(i)) { status = 'blocked'; type = 'blocked'; capacity = 0; }
    
    rooms.push({
      room_number: i.toString(),
      capacity,
      room_type: type,
      price_per_month: capacity * 1000,
      block: 'B',
      status,
      building: 'Hostel B',
      floor: 1
    });
  }
  
  // Block C: 87-114 (Double rooms with some 4-bed rooms)
  for (let i = 87; i <= 114; i++) {
    let status = 'vacant';
    let type = 'double';
    let capacity = 2;
    
    // Add some 4-bed rooms in Block C
    if ([90, 95, 105, 110].includes(i)) {
      type = 'quad';
      capacity = 4;
    }
    
    if ([93, 94, 98, 99, 100, 102, 106, 107, 113, 114].includes(i)) { status = 'blocked'; type = 'blocked'; capacity = 0; }
    
    rooms.push({
      room_number: i.toString(),
      capacity,
      room_type: type,
      price_per_month: capacity * 1000,
      block: 'C',
      status,
      building: 'Hostel C',
      floor: 1
    });
  }
  
  // Insert rooms
  for (const room of rooms) {
    await Room.create(room);
  }
  
  console.log(`Seeded ${rooms.length} rooms successfully`);
  console.log('Room types include: single, double, triple, and quad (4-bed) rooms');
}

// Run if called directly
if (require.main === module) {
  const { initializeDatabase } = require('./config/database');
  
  initializeDatabase()
    .then(() => seedRooms())
    .then(() => process.exit(0))
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = seedRooms;

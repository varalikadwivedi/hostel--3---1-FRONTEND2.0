const { getDatabase } = require('../config/database');
const Room = require('../models/Room');

async function seedRooms() {
  try {
    console.log('Starting room seeding...');
    
    // Room data based on the original static data
    const roomData = {
      A: [
        // Regular rooms 1-43
        ...Array.from({ length: 43 }, (_, i) => {
          const roomNumber = i + 1;
          let status = 'vacant';
          let type = 'single';
          let capacity = 1;
          
          // Special rooms
          if (roomNumber === 2) {
            status = 'store';
            type = 'store';
            capacity = 0;
          } else if ([3, 9, 10, 20, 29, 31, 32].includes(roomNumber)) {
            status = 'blocked';
            type = 'blocked';
            capacity = 0;
          }
          
          return {
            room_number: roomNumber.toString(),
            capacity,
            room_type: type,
            price_per_month: 0,
            block: 'A',
            status,
            building: 'Hostel A',
            floor: 1
          };
        })
      ],
      B: [
        // Regular rooms 44-86
        ...Array.from({ length: 43 }, (_, i) => {
          const roomNumber = i + 44;
          let status = 'vacant';
          let type = 'triple';
          let capacity = 3;
          
          // Special roomsThe Rooms.jsx file has been created successfully. Now, I will proceed to test the dynamic room management functionality to ensure everything is working as expected.



<execute_command>
<command>cd backend && node server.js</command>
</execute_command>

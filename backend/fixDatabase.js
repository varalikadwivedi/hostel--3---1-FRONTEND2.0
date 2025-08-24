const { initializeDatabase, getDatabase } = require('./config/database');
const Room = require('./models/Room');

async function fixDatabase() {
  try {
    await initializeDatabase();
    const db = getDatabase();
    
    console.log('Fixing database schema...');
    
    // Add missing columns one by one
    const columns = [
      { name: 'status', type: 'TEXT DEFAULT "vacant"' },
      { name: 'building', type: 'TEXT DEFAULT "Hostel"' },
      { name: 'floor', type: 'INTEGER DEFAULT 1' },
      { name: 'price_per_month', type: 'DECIMAL(10,2) DEFAULT 0' },
      { name: 'amenities', type: 'TEXT' }
    ];
    
    for (const column of columns) {
      try {
        await new Promise((resolve, reject) => {
          db.run(`ALTER TABLE rooms ADD COLUMN ${column.name} ${column.type}`, (err) => {
            if (err && err.message.includes('duplicate column name')) {
              console.log(`Column ${column.name} already exists`);
              resolve();
            } else if (err) {
              console.error(`Error adding ${column.name}:`, err.message);
              reject(err);
            } else {
              console.log(`Added ${column.name} column`);
              resolve();
            }
          });
        });
      } catch (err) {
        console.log(`Skipping ${column.name}:`, err.message);
      }
    }
    
    // Wait for schema changes to complete
    setTimeout(async () => {
      try {
        console.log('Starting room seeding...');
        await require('./seedRooms')();
        console.log('Database fixed and rooms seeded successfully!');
      } catch (err) {
        console.error('Error seeding rooms:', err.message);
      }
    }, 500);
    
  } catch (error) {
    console.error('Database fix error:', error.message);
  }
}

// Run if called directly
if (require.main === module) {
  fixDatabase().catch(console.error);
}

module.exports = fixDatabase;

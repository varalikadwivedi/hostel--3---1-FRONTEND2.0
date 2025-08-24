const { initializeDatabase, getDatabase } = require('./config/database');

async function checkSchema() {
  try {
    // Initialize the database
    await initializeDatabase();
    const db = getDatabase();

    // Check the rooms table schema
    db.all('PRAGMA table_info(rooms)', (err, rows) => {
      if (err) {
        console.error('Error getting table info:', err);
        return;
      }
      
      console.log('Rooms table schema:');
      rows.forEach(row => {
        console.log(`- ${row.name}: ${row.type} ${row.notnull ? 'NOT NULL' : ''} ${row.dflt_value ? `DEFAULT ${row.dflt_value}` : ''}`);
      });
      
      // Check a specific room to see current values
      db.get('SELECT * FROM rooms WHERE id = 3', (err, room) => {
        if (err) {
          console.error('Error getting room:', err);
          return;
        }
        
        console.log('\nCurrent room data (ID 3):');
        console.log(room);
      });
    });
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

checkSchema();

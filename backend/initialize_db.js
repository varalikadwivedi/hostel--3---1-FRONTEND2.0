const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.serialize(() => {
  // Create users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    phone TEXT,
    address TEXT,
    enrollment_number TEXT,
    room_number INTEGER
  )`, (err) => {
    if (err) {
      console.error("Error creating users table:", err);
    } else {
      console.log("Users table created successfully.");
    }
  });

  // Create rooms table
  db.run(`CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_number INTEGER NOT NULL,
    status TEXT NOT NULL,
    type TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    block TEXT NOT NULL,
    is_available BOOLEAN NOT NULL
  )`, (err) => {
    if (err) {
      console.error("Error creating rooms table:", err);
    } else {
      console.log("Rooms table created successfully.");
    }
  });
});

db.close();

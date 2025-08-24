const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.serialize(() => {
  // Query for users
  db.all("SELECT * FROM users", [], (err, users) => {
    if (err) {
      console.error("Error fetching users:", err);
      return;
    }
    console.log("Existing Users:", users);
  });

  // Query for rooms
  db.all("SELECT * FROM rooms", [], (err, rooms) => {
    if (err) {
      console.error("Error fetching rooms:", err);
      return;
    }
    console.log("Rooms:", rooms);
  });
});

db.close();

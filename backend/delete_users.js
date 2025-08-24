const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.serialize(() => {
  // Delete all users
  db.run("DELETE FROM users", (err) => {
    if (err) {
      console.error("Error deleting users:", err);
    } else {
      console.log("All users deleted successfully.");
    }
  });
});

db.close();

const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./toko_tanaman.db');

db.run("ALTER TABLE pesanan ADD COLUMN user_id INTEGER", (err) => {
  if (err) {
    if (err.message.includes("duplicate column name")) {
      console.log("Column already exists. All good.");
    } else {
      console.error(err.message);
    }
  } else {
    console.log("Column user_id added successfully.");
  }
  db.close();
});

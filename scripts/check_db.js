const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./toko_tanaman.db');

db.all("SELECT id, produk, user_id FROM pesanan ORDER BY id DESC LIMIT 5", (err, rows) => {
  if (err) {
    console.error(err.message);
  } else {
    console.log(rows);
  }
  db.close();
});

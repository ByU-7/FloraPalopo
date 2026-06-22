const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./toko_tanaman.db');

db.all("PRAGMA table_info(pesanan)", (err, rows) => {
  if (err) console.error(err.message);
  else console.log(rows);
  db.close();
});

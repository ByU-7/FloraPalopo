const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const multer = require("multer");

const app = express();
const db = new sqlite3.Database("./toko_tanaman.db");

// Konfigurasi Multer untuk upload gambar
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "public/uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  },
});
const upload = multer({ storage: storage });

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// API untuk Ambil Semua Data
app.get("/api/tanaman", (req, res) => {
  db.all("SELECT * FROM tanaman", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// API untuk Tambah Data
app.post("/api/tanaman", (req, res) => {
  const { nama, harga, kategori, gambar, stok, deskripsi } = req.body;
  db.run(
    "INSERT INTO tanaman (nama, harga, kategori, gambar, stok, deskripsi) VALUES (?, ?, ?, ?, ?, ?)",
    [nama, harga, kategori, gambar, stok || 0, deskripsi || ""],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    },
  );
});

// API untuk Update Data
app.put("/api/tanaman/:id", (req, res) => {
  const { id } = req.params;
  const { nama, harga, kategori, gambar, stok, deskripsi } = req.body;
  db.run(
    "UPDATE tanaman SET nama = ?, harga = ?, kategori = ?, gambar = ?, stok = ?, deskripsi = ? WHERE id = ?",
    [nama, harga, kategori, gambar, stok || 0, deskripsi || "", id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Produk berhasil diperbarui" });
    },
  );
});

// API untuk Upload Gambar
app.post("/api/upload", upload.single("gambar"), (req, res) => {
  if (!req.file)
    return res.status(400).json({ error: "Tidak ada file yang diupload" });
  const filePath = "/uploads/" + req.file.filename;
  res.json({ path: filePath });
});

// API untuk Hapus Data
app.delete("/api/tanaman/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM tanaman WHERE id = ?", id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Produk berhasil dihapus" });
  });
});

// Buat tabel pesanan jika belum ada
db.run(`CREATE TABLE IF NOT EXISTS pesanan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    produk TEXT NOT NULL,
    jumlah INTEGER DEFAULT 1,
    total INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Menunggu',
    waktu DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// API untuk Ambil Semua Pesanan
app.get("/api/pesanan", (req, res) => {
  db.all("SELECT * FROM pesanan ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// API untuk Buat Pesanan Baru
app.post("/api/pesanan", (req, res) => {
  const { produk, jumlah, total } = req.body;
  db.run(
    "INSERT INTO pesanan (produk, jumlah, total) VALUES (?, ?, ?)",
    [produk, jumlah || 1, total || 0],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    },
  );
});

// API untuk Update Status Pesanan
app.patch("/api/pesanan/:id", (req, res) => {
  const { status } = req.body;
  db.run(
    "UPDATE pesanan SET status = ? WHERE id = ?",
    [status, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Status diperbarui" });
    },
  );
});

app.listen(3000, () => console.log("Server berjalan di http://localhost:3000"));

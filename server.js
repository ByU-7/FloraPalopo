const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const multer = require("multer");
const bcrypt = require("bcryptjs");
const session = require("express-session");

const app = express();
const db = new sqlite3.Database("./toko_tanaman.db");

// Konfigurasi Session
app.use(
  session({
    secret: "florapalopo-secret-key-2024",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 24 jam
      httpOnly: true,
    },
  })
);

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

// ============================================
// TABEL DATABASE
// ============================================

// Buat tabel users jika belum ada
db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'pelanggan',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// Buat tabel pesanan jika belum ada
db.run(`CREATE TABLE IF NOT EXISTS pesanan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    produk TEXT NOT NULL,
    jumlah INTEGER DEFAULT 1,
    total INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Menunggu',
    waktu DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// Membuat akun admin bawaan (default)
const adminEmail = "admin@florapalopo.id";
const adminPassword = "admin123";
db.get("SELECT id FROM users WHERE email = ?", [adminEmail], (err, row) => {
  if (!row) {
    const hashedPassword = bcrypt.hashSync(adminPassword, 10);
    db.run(
      "INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)",
      ["Admin FloraPalopo", adminEmail, hashedPassword, "admin"],
      (err) => {
        if (!err) console.log("Akun admin default berhasil dibuat!");
      }
    );
  }
});

// ============================================
// MIDDLEWARE AUTENTIKASI
// ============================================

function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Anda harus login terlebih dahulu" });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.userId || req.session.role !== "admin") {
    return res.status(403).json({ error: "Akses ditolak. Hanya admin." });
  }
  next();
}

// ============================================
// API AUTENTIKASI
// ============================================

// Pendaftaran Akun (Register)
app.post("/api/register", (req, res) => {
  const { nama, email, password } = req.body;

  if (!nama || !email || !password) {
    return res.status(400).json({ error: "Semua field wajib diisi" });
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: "Password minimal 6 karakter" });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  db.run(
    "INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, 'pelanggan')",
    [nama, email, hashedPassword],
    function (err) {
      if (err) {
        if (err.message.includes("UNIQUE")) {
          return res
            .status(400)
            .json({ error: "Email sudah terdaftar" });
        }
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Registrasi berhasil! Silakan login." });
    }
  );
});

// Masuk Akun (Login)
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email dan password wajib diisi" });
  }

  db.get("SELECT * FROM users WHERE email = ?", [email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) {
      return res.status(401).json({ error: "Email atau password salah" });
    }

    const isValid = bcrypt.compareSync(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: "Email atau password salah" });
    }

    // Simpan session
    req.session.userId = user.id;
    req.session.nama = user.nama;
    req.session.email = user.email;
    req.session.role = user.role;

    res.json({
      message: "Login berhasil",
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
      },
    });
  });
});

// Keluar Akun (Logout)
app.post("/api/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: "Gagal logout" });
    res.json({ message: "Logout berhasil" });
  });
});

// Mengecek status login pengguna saat ini
app.get("/api/me", (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Belum login" });
  }
  res.json({
    user: {
      id: req.session.userId,
      nama: req.session.nama,
      email: req.session.email,
      role: req.session.role,
    },
  });
});

// ============================================
// API TANAMAN (Publik: GET, Admin: CUD)
// ============================================

// API untuk Mengambil Semua Data Tanaman (Dapat diakses Publik)
app.get("/api/tanaman", (req, res) => {
  db.all("SELECT * FROM tanaman", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// API untuk Menambah Data Tanaman (Hanya Admin)
app.post("/api/tanaman", requireAdmin, (req, res) => {
  const { nama, harga, kategori, gambar, stok, deskripsi } = req.body;
  db.run(
    "INSERT INTO tanaman (nama, harga, kategori, gambar, stok, deskripsi) VALUES (?, ?, ?, ?, ?, ?)",
    [nama, harga, kategori, gambar, stok || 0, deskripsi || ""],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

// API untuk Memperbarui Data Tanaman (Hanya Admin)
app.put("/api/tanaman/:id", requireAdmin, (req, res) => {
  const { id } = req.params;
  const { nama, harga, kategori, gambar, stok, deskripsi } = req.body;
  db.run(
    "UPDATE tanaman SET nama = ?, harga = ?, kategori = ?, gambar = ?, stok = ?, deskripsi = ? WHERE id = ?",
    [nama, harga, kategori, gambar, stok || 0, deskripsi || "", id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Produk berhasil diperbarui" });
    }
  );
});

// API untuk Mengunggah Gambar (Hanya Admin)
app.post("/api/upload", requireAdmin, upload.single("gambar"), (req, res) => {
  if (!req.file)
    return res.status(400).json({ error: "Tidak ada file yang diupload" });
  const filePath = "/uploads/" + req.file.filename;
  res.json({ path: filePath });
});

// API untuk Menghapus Data Tanaman (Hanya Admin)
app.delete("/api/tanaman/:id", requireAdmin, (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM tanaman WHERE id = ?", id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Produk berhasil dihapus" });
  });
});

// ============================================
// API PESANAN
// ============================================

// API untuk Mengambil Semua Pesanan (Harus Login)
app.get("/api/pesanan", requireLogin, (req, res) => {
  const query = req.session.role === 'admin'
    ? `SELECT pesanan.*, users.nama AS pembeli FROM pesanan LEFT JOIN users ON pesanan.user_id = users.id ORDER BY pesanan.id DESC`
    : `SELECT pesanan.*, users.nama AS pembeli FROM pesanan LEFT JOIN users ON pesanan.user_id = users.id WHERE pesanan.user_id = ? OR pesanan.user_id IS NULL ORDER BY pesanan.id DESC`;
  
  const params = req.session.role === 'admin' ? [] : [req.session.userId];

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// API untuk Membuat Pesanan Baru (Harus Login)
app.post("/api/pesanan", requireLogin, (req, res) => {
  const { produk, jumlah, total } = req.body;
  const user_id = req.session.userId;
  db.run(
    "INSERT INTO pesanan (produk, jumlah, total, user_id) VALUES (?, ?, ?, ?)",
    [produk, jumlah || 1, total || 0, user_id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

// API untuk Memperbarui Status Pesanan (Hanya Admin)
app.patch("/api/pesanan/:id", requireAdmin, (req, res) => {
  const { status } = req.body;
  db.run(
    "UPDATE pesanan SET status = ? WHERE id = ?",
    [status, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Status diperbarui" });
    }
  );
});

app.listen(3000, () => console.log("Server berjalan di http://localhost:3000"));

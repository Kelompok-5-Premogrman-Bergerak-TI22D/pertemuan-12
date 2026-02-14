const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:8100',
  optionsSuccessStatus: 200
}));
app.use(bodyParser.json());

// Secret key untuk JWT (di production, simpan di .env)
const SECRET_KEY = "kunci_rahasia_jwt_2024_super_aman";

// ========== KONEKSI DATABASE ==========
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // Sesuaikan dengan password MySQL Anda
  database: 'db_kampus'
});

db.connect((err) => {
  if (err) {
    console.error('❌ Koneksi database gagal:', err);
    return;
  }
  console.log('✅ Koneksi database berhasil!');
});

// ========== ENDPOINT REGISTER ==========
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;

  // Validasi input
  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password harus diisi!' });
  }

  if (password.length < 3) {
    return res.status(400).json({ error: 'Password minimal 3 karakter!' });
  }

  try {
    // Enkripsi password dengan bcrypt (10 rounds = tingkat keamanan)
    const hashedPassword = await bcrypt.hash(password, 10);
    
    console.log('📝 Mencoba registrasi user:', username);
    console.log('🔒 Password terenkripsi:', hashedPassword);

    // Simpan ke database
    const sql = 'INSERT INTO users (username, password_hash) VALUES (?, ?)';
    db.query(sql, [username, hashedPassword], (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ error: 'Username sudah digunakan!' });
        }
        console.error('❌ Error database:', err);
        return res.status(500).json({ error: 'Gagal menyimpan data!' });
      }

      console.log('✅ Registrasi berhasil! User ID:', result.insertId);
      res.json({ 
        message: 'Registrasi Berhasil!',
        userId: result.insertId 
      });
    });

  } catch (error) {
    console.error('❌ Error enkripsi:', error);
    res.status(500).json({ error: 'Terjadi kesalahan server!' });
  }
});

// ========== ENDPOINT LOGIN ==========
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  // Validasi input
  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password harus diisi!' });
  }

  console.log('🔍 Mencoba login:', username);

  // Cari user di database
  const sql = 'SELECT * FROM users WHERE username = ?';
  db.query(sql, [username], async (err, results) => {
    if (err) {
      console.error('❌ Error database:', err);
      return res.status(500).json({ error: 'Terjadi kesalahan server!' });
    }

    // Cek apakah user ditemukan
    if (results.length === 0) {
      console.log('❌ User tidak ditemukan:', username);
      return res.status(401).json({ error: 'Username tidak ditemukan!' });
    }

    const user = results[0];

    try {
      // Bandingkan password input dengan hash di database
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);

      if (!isPasswordValid) {
        console.log('❌ Password salah untuk user:', username);
        return res.status(401).json({ error: 'Password salah!' });
      }

      // Jika benar, buat JWT Token
      const token = jwt.sign(
        { 
          id: user.id, 
          username: user.username 
        },
        SECRET_KEY,
        { expiresIn: '1h' } // Token berlaku 1 jam
      );

      console.log('✅ Login berhasil! Token dibuat untuk:', username);
      console.log('🎫 Token:', token.substring(0, 50) + '...');

      res.json({
        message: 'Login Sukses!',
        token: token,
        user: {
          id: user.id,
          username: user.username
        }
      });

    } catch (error) {
      console.error('❌ Error validasi password:', error);
      res.status(500).json({ error: 'Terjadi kesalahan server!' });
    }
  });
});

// ========== ENDPOINT PROTECTED (Contoh halaman yang butuh token) ==========
app.get('/api/profile', verifyToken, (req, res) => {
  // req.user sudah berisi data dari token
  res.json({
    message: 'Ini halaman yang dilindungi!',
    user: req.user
  });
});

// Middleware untuk verifikasi token
function verifyToken(req, res, next) {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).json({ error: 'Token tidak ditemukan!' });
  }

  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), SECRET_KEY);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token tidak valid!' });
  }
}

// Start server
app.listen(PORT, () => {
  console.log('🚀 Server Authentication berjalan di http://localhost:' + PORT);
  console.log('🔒 SECRET_KEY aktif untuk JWT');
  console.log('📡 CORS: Hanya menerima dari http://localhost:8100');
});
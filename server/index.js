const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({
    origin: 'http://localhost:3000', // Izinkan request dari frontend React
    credentials: true // Izinkan pengiriman cookie
}));
app.use(express.json()); // Body parser
app.use(cookieParser()); // Cookie parser 

// --- ROUTES ---

// Endpoint Register
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validasi input
        if (!username || !email || !password) {
            return res.status(400).json({ message: "Semua field wajib diisi" });
        }

        // Cek jika user sudah ada
        const [userExists] = await pool.query(
            "SELECT * FROM users WHERE email = ? OR username = ?",
            [email, username]
        );

        if (userExists.length > 0) {
            return res.status(409).json({ message: "Email atau Username sudah terdaftar" });
        }

        // Hash password 
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Simpan ke database
        await pool.query(
            "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
            [username, email, hashedPassword]
        );

        res.status(201).json({ message: "User berhasil dibuat" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// Endpoint Login 
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body; // Form Login: Email/Username dan Password 

        // Validasi input
        if (!email || !password) {
            return res.status(400).json({ message: "Email dan password wajib diisi" }); // 
        }

        // Cari user berdasarkan email (bisa juga ditambah 'OR username = ?' jika ingin)
        const [users] = await pool.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
             // Jika login gagal, tampilkan pesan error 
            return res.status(401).json({ message: "Email atau password salah" });
        }

        const user = users[0];

        // Cek password
        const isMatch = await bcrypt.compare(password, user.password); // 

        if (!isMatch) {
            // Jika login gagal, tampilkan pesan error 
            return res.status(401).json({ message: "Email atau password salah" });
        }

        // Jika login berhasil: Buat JWT 
        const token = jwt.sign(
            { id: user.id, email: user.email, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: '1h' } // Token berlaku 1 jam
        );

        // Kirim JWT sebagai HttpOnly Cookie 
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // true jika pakai HTTPS
            maxAge: 3600000 // 1 jam
        });

        res.status(200).json({ message: "Login berhasil" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// Middleware verifikasi JWT
const verifyToken = (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Akses ditolak. Tidak ada token." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Simpan data user di request
        next();
    } catch (error) {
        res.status(400).json({ message: "Token tidak valid" });
    }
};

// Endpoint Dashboard (Protected Route) 
app.get('/api/dashboard', verifyToken, (req, res) => {
    // Halaman/dashboard hanya bisa diakses jika JWT valid 
    res.status(200).json({ 
        message: `Selamat datang di Dashboard, ${req.user.username}!`,
        user: req.user 
    });
});

// Endpoint Logout 
app.post('/api/logout', (req, res) => {
    // Hapus HttpOnly Cookie
    res.cookie('token', '', {
        httpOnly: true,
        expires: new Date(0) // Set kedaluwarsa ke masa lalu
    });
    res.status(200).json({ message: "Logout berhasil" });
});


app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});
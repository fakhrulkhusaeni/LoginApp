# Login System - React + Node.js

## Deskripsi
Aplikasi web sederhana dengan fitur login dan dashboard menggunakan autentikasi JWT (HttpOnly cookie).

## Tech Stack
- **Frontend:** React.js, TailwindCSS
- **Backend:** Node.js (Express.js), MySQL, bcrypt, JWT
- **Database:** MySQL
- **Testing:** Postman

## Arsitektur Singkat
- Login form mengirim data ke /api/login
- Server memvalidasi user, membuat JWT, dan menyimpannya di HttpOnly Cookie
- Dashboard hanya bisa diakses jika token valid
- Logout menghapus cookie
- Rate limit diterapkan (5 percobaan/menit per IP)
- Validasi form (email format dan field wajib diisi)

## Cara Menjalankan Project
- Buat file .env di folder server:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=javis_auth_db
JWT_SECRET=inisecretkeyyangsangataman
- Import database terlebih dahulu di MySQL

### 1. Backend
cd server
npm run dev

### 2. Frontend
cd client
npm start


import express from 'express';
const app = express();
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xssClean from 'xss-clean';
import hpp from 'hpp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, 'config/config.env') }); // Memuat file konfigurasi environment
import errorMiddleware from './middlewares/errors.js';
import cookieParser from 'cookie-parser';
import cors from 'cors'
import bodyParser from 'body-parser';

// Menangani kesalahan yang tidak terduga (Uncaught exceptions)
process.on('uncaughtException', (err) => {
    console.error(`Error: ${err.message}`); // Menampilkan pesan error
    console.error('Shutting down server...'); // Memberi tahu bahwa server akan dimatikan
    process.exit(1); // Menghentikan proses dengan kode keluar 1
});

const origin = process.env.origin_url ? process.env.origin_url.split(',') : [];

app.use(cors({
    credentials: true, origin: origin,
}));


// Koneksi ke Database
import { connectDatabase } from './config/dbConnect.js';
if (process.env.NODE_ENV !== 'test') {
    connectDatabase(); // Memanggil fungsi untuk menghubungkan ke database
}

app.use(express.json()); // Middleware untuk mem-parsing JSON dari request body
app.use(bodyParser.urlencoded({ extended: true }))
app.use(cookieParser()); // Middleware untuk mem-parsing cookie

// 1. Set Security Headers
app.use(helmet());

// 2. Limit Requests (Mencegah DDoS/Spam)
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 menit
    max: 1000 // maks 1000 request per IP (aman untuk development)
});
app.use('/api', limiter);

// 3. Prevent NoSQL Injection
app.use(mongoSanitize());

// 4. Prevent XSS Attacks
app.use(xssClean());

// 5. Prevent Parameter Pollution
app.use(hpp());

// Health check endpoint (tidak memerlukan autentikasi)
app.get('/api/web-beras/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

// Menambahkan rute API
import productRoutes from './routes/products.js';
import authRoutes from './routes/auth.js';
import jenisberasRoutes from './routes/jenisberas.js';
app.use('/api/web-beras/', productRoutes); // Rute untuk produk
app.use('/api/web-beras/', authRoutes); // Rute untuk autentikasi
app.use('/api/web-beras/', jenisberasRoutes); // Rute untuk jenis beras

// Menggunakan middleware error untuk menangani error di seluruh aplikasi
app.use(errorMiddleware);

// Memulai server pada port yang ditentukan dalam environment, kecuali saat testing
let server;
if (process.env.NODE_ENV !== 'test') {
    server = app.listen(process.env.PORT, () => {
        console.log(`Server started on PORT: ${process.env.PORT} in ${process.env.NODE_ENV} mode`); // Memberi tahu bahwa server telah dimulai
    });
}

// Menangani kesalahan promise yang tidak tertangani (Unhandled Promise rejection)
process.on('unhandledRejection', (err) => {
    console.log(`Unhandled Promise Rejection: ${err.message}`); // Menampilkan pesan error dari promise
    console.error('Shutting down server...'); // Memberi tahu bahwa server akan dimatikan
    if (server) {
        server.close(() => {
            process.exit(1); // Menghentikan proses dengan kode keluar 1
        });
    } else {
        process.exit(1);
    }
});

export default app;

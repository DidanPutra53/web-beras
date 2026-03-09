// Membuat kelas ErrorHandler yang mewarisi dari kelas Error
class ErrorHandler extends Error {
    // Konstruktor untuk inisialisasi pesan error dan status kode
    constructor(message, statusCode) {
        super(message); // Memanggil konstruktor dari kelas Error untuk menyimpan pesan
        this.statusCode = statusCode; // Menetapkan status kode error
        Error.captureStackTrace(this, this.constructor); // Menangkap stack trace untuk error yang terjadi
    }
}

// Mengekspor kelas ErrorHandler agar dapat digunakan di bagian lain aplikasi
export default ErrorHandler;

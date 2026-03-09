import ErrorHandler from "../utils/errorHandler.js";

export default (err, req, res, next) => {
    // Membuat objek error dengan status code dan message default jika tidak ada
    let error = {
        statusCode: err.statusCode || 500, // Jika statusCode tidak ada, gunakan 500 (Internal Server Error)
        message: err.message || "Internal Server Error" // Pesan default jika tidak ada pesan error
    }

    // Handle Invalid Mongoose ID Error => Jika terjadi kesalahan dalam ID Mongoose (misalnya ID tidak valid)
    if (err.name === "CastError") {
        const message = `Resource not found. Invalid: ${err.path}`; // Menyusun pesan error
        error = new ErrorHandler(message, 404); // Menggunakan ErrorHandler dengan status 404
    }

    // Handle validation error => Jika terjadi error validasi
    if (err.name === "ValidationError") {
        const message = Object.values(err.errors).map(val => val.message); // Mengambil semua pesan validasi dari error
        error = new ErrorHandler(message, 400); // Menggunakan ErrorHandler dengan status 400
    }

    // Jika error adalah instance dari ErrorHandler
    if (err instanceof ErrorHandler) {
        error = err; // Gunakan error yang sudah dibuat
    }

    // Handle Mongoose duplicate key error => Jika terjadi error karena duplikat key pada Mongoose
    if (err.code === 11000) {
        const message = `Duplicate field value: ${Object.keys(err.keyValue)}`; // Pesan error untuk duplikat field
        error = new ErrorHandler(message, 400); // Menggunakan ErrorHandler dengan status 400
    }

    // Handle wrong JWT error => Jika terjadi kesalahan pada JSON Web Token
    if (err.name === 'JsonWebTokenError') {
        const message = `Token autentikasi tidak valid, silakan login ulang`;
        error = new ErrorHandler(message, 401);
    }

    // Handle JWT expired error => Jika JWT sudah kedaluwarsa
    if (err.name === 'TokenExpiredError') {
        const message = `Sesi Anda sudah berakhir, silakan login kembali`;
        error = new ErrorHandler(message, 401);
    }

    // Menangani error berdasarkan lingkungan (development atau production)
    if (process.env.NODE_ENV === 'DEVELOPMENT' || process.env.NODE_ENV === 'development') {
        // Jika dalam mode development, kirimkan detail error dan stack trace
        res.status(error.statusCode).json({
            message: error.message,
            error: err,
            stack: err.stack
        });
    } else {
        // Jika dalam mode production (atau lainnya), kirimkan hanya pesan error
        res.status(error.statusCode).json({
            message: error.message || 'Internal Server Error',
        });
    }
}

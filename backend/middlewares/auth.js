import catchAsyncErrors from "./catchAsyncErrors.js";
import ErrorHandler from "../utils/errorHandler.js";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// Middleware untuk memeriksa apakah pengguna terotentikasi => Mengecek otentikasi pengguna
export const isAuthenticatedUser = catchAsyncErrors(async (req, res, next) => {
  // Mengambil token dari cookies
  const { token } = req.cookies;

  // Jika token tidak ada, kirimkan error 401 (tidak terotorisasi)
  if (!token) {
    return next(new ErrorHandler("Tidak terotorisasi, silakan login", 401));
  }

  // Verifikasi token dengan JWT_SECRET
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  // Menemukan pengguna berdasarkan ID yang ada pada token yang sudah didekode
  req.user = await User.findById(decoded.id);

  // Cek apakah token version masih valid (belum di-logout)
  if (decoded.v !== undefined && decoded.v !== req.user.tokenVersion) {
    return next(new ErrorHandler("Token sudah tidak valid, silakan login ulang", 401));
  }

  next(); // Lanjutkan ke middleware berikutnya
});

// Middleware untuk mengatur peran yang diizinkan untuk mengakses route => Otorisasi berdasarkan peran
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // Mengecek apakah peran pengguna ada dalam daftar peran yang diizinkan
    if (!roles.includes(req.user.role)) {
      // Jika tidak, kirimkan error 403 (akses ditolak)
      return next(
        new ErrorHandler(`Peran ${req.user.role} tidak diizinkan`, 403)
      );
    }
    next(); // Lanjutkan ke middleware berikutnya jika peran sesuai
  };
};

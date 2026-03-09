import catchAsyncErrors from "../middlewares/catchAsyncErrors.js";
import User from "../models/userModel.js"
import ErrorHandler from "../utils/errorHandler.js";
import sendToken from "../utils/sendToken.js";

// Mendaftarkan pengguna baru => /api/web-beras/admin/register
export const registerUser = catchAsyncErrors(async (req, res) => {
    const { username, password } = req.body;

    // Memeriksa apakah sudah ada pengguna dengan peran "admin"
    const adminExists = await User.findOne({ role: "admin" });

    // Menentukan peran berdasarkan ada tidaknya pengguna admin
    const role = adminExists ? "user" : "admin";

    // Membuat pengguna baru dengan peran yang ditentukan
    const user = await User.create({
        username,
        password,
        role,
    });

    // Mengirimkan respons sukses tanpa mengubah session admin
    res.status(201).json({
        success: true,
        user,
    });
});

// Login pengguna => /api/web-beras/login
export const loginUser = catchAsyncErrors(async (req, res, next) => {
    const { username, password } = req.body;

    // Memeriksa apakah username dan password ada dalam permintaan
    if (!username || !password) {
        return next(new ErrorHandler('Harap masukkan username dan password', 400))
    }

    // Mencari pengguna berdasarkan username dan memeriksa kecocokan password
    const user = await User.findOne({ username }).select('+password');

    // Cek apakah akun terkunci
    if (user) {
        if (user.lockUntil && user.lockUntil > Date.now()) {
            const minutes = Math.ceil((user.lockUntil - Date.now()) / 60000);
            return next(new ErrorHandler(`Akun terkunci karena terlalu banyak percobaan gagal. Silakan coba lagi dalam ${minutes} menit.`, 403));
        }

        // Reset lock jika sudah lewat waktunya
        if (user.lockUntil && user.lockUntil < Date.now()) {
            user.failedLoginAttempts = 0;
            user.lockUntil = undefined;
            await user.save();
        }
    }

    // Jika pengguna tidak ditemukan atau password tidak sesuai, kirimkan error
    if (!user || !(await user.matchPassword(password))) {
        // Increment failed attempts jika user ditemukan
        if (user) {
            user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
            if (user.failedLoginAttempts >= 5) {
                user.lockUntil = Date.now() + 5 * 60 * 1000; // Lock 5 menit
            }
            await user.save();
        }
        return next(new ErrorHandler('Username atau password salah', 401));
    }

    // Login sukses: Reset failed attempts
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;

    // Increment tokenVersion untuk invalidasi sesi lama di perangkat lain
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    // Mengirimkan token jika login berhasil
    sendToken(user, 200, res);
})

// Logout pengguna => /api/web-beras/logout
export const logoutUser = catchAsyncErrors(async (req, res) => {
    // Increment tokenVersion agar semua JWT lama tidak valid
    await User.findByIdAndUpdate(req.user._id, {
        $inc: { tokenVersion: 1 }
    });

    // Menghapus token dari cookie untuk logout pengguna
    res.cookie('token', null, {
        expires: new Date(Date.now()),
        httpOnly: true,
    });
    res.status(200).json({
        message: 'Pengguna berhasil logout'
    });
})

// Mendapatkan profil pengguna saat ini => /api/web-beras/profile
export const getUserProfile = catchAsyncErrors(async (req, res) => {
    // Mencari pengguna berdasarkan ID dari token yang diberikan
    const user = await User.findById(req.user._id);

    //Jika pengguna tidak ditemukan, kirimkan error
    if (!user) {
        return next(new ErrorHandler('Pengguna tidak ditemukan', 404))
    }

    // Mengirimkan data pengguna jika ditemukan
    res.status(200).json({
        user,
    });
})

// Memperbarui password => /api/web-beras/password/update
export const updatePassword = catchAsyncErrors(async (req, res, next) => {
    // Mencari pengguna berdasarkan ID dan memilih password untuk pembaruan
    const user = await User.findById(req.user._id).select('+password');

    // Memeriksa apakah password saat ini sesuai
    if (!user || !(await user.matchPassword(req.body.currentPassword))) {
        return next(new ErrorHandler('Password saat ini salah', 401))
    }

    // Memperbarui password dan menyimpannya
    user.password = req.body.password;
    await user.save();

    // Mengirimkan respons sukses setelah password diperbarui
    res.status(200).json({
        success: true,
    })
})

// Mendapatkan semua pengguna dari dashboard admin => /api/web-beras/admin/users
export const allUsers = catchAsyncErrors(async (req, res, next) => {
    // Mendapatkan daftar semua pengguna
    const users = await User.find()

    // Mengirimkan daftar pengguna
    res.status(200).json({
        users,
    })
})

// Mendapatkan detail pengguna dari dashboard admin => /api/web-beras/admin/user/:id
export const userDetail = catchAsyncErrors(async (req, res, next) => {
    // Mencari pengguna berdasarkan ID yang diberikan
    const user = await User.findById(req.params.id)

    // Jika pengguna tidak ditemukan, kirimkan error
    if (!user) {
        return next(new ErrorHandler('Pengguna tidak ditemukan', 404))
    }

    // Mengirimkan detail pengguna
    res.status(200).json({
        user,
    })
})

// Memperbarui detail pengguna dari dashboard admin => /api/web-beras/admin/user/:id
export const updateUser = catchAsyncErrors(async (req, res, next) => {
    const newUserdata = {
        username: req.body.username,
        role: req.body.role,
    };

    // Memeriksa apakah peran baru adalah "admin"
    if (newUserdata.role === "admin") {
        // Memeriksa apakah sudah ada admin lain
        const existingAdmin = await User.findOne({ role: "admin" });

        // Jika ada admin lain dan yang diubah bukan admin yang sedang diupdate
        if (existingAdmin && existingAdmin._id.toString() !== req.params.id) {
            return res.status(400).json({
                message: "Hanya diperbolehkan satu admin."
            });
        }
    }

    // Memperbarui data pengguna
    const user = await User.findByIdAndUpdate(req.params.id, newUserdata, {
        new: true,
    });

    // Mengirimkan respons setelah pembaruan pengguna
    res.status(200).json({
        success: true,
        user
    });
});

// Menghapus pengguna dari dashboard admin => /api/web-beras/admin/user/:id
export const deleteUser = catchAsyncErrors(async (req, res, next) => {
    // Mencari pengguna berdasarkan ID yang diberikan
    const user = await User.findById(req.params.id);

    // Jika pengguna tidak ditemukan, kirimkan error
    if (!user) {
        return next(new ErrorHandler('Pengguna tidak ditemukan', 404));
    }

    // Memeriksa apakah pengguna yang akan dihapus adalah admin
    if (user.role === 'admin') {
        return next(new ErrorHandler('Tidak dapat menghapus pengguna admin', 403));
    }

    // Menghapus pengguna
    await user.deleteOne();

    // Mengirimkan respons sukses setelah penghapusan
    res.status(200).json({
        success: true,
    });
});

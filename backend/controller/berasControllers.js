import jenisBeras from "../models/jenisberasModel.js";
import Product from "../models/berasModel.js";
import ErrorHandler from "../utils/errorHandler.js";
import catchAsyncErrors from "../middlewares/catchAsyncErrors.js";
import APIFilters from "../utils/apiFilters.js";

// Menampilkan semua produk beras => /api/web-beras/products
export const getsemuaBeras = catchAsyncErrors(async (req, res, next) => {
    // Menggunakan API filters untuk memfilter produk berdasarkan query yang diterima
    const apiFilters = new APIFilters(
        Product.find().populate('jenis_beras', 'name'), // Menampilkan hanya 'name' dari jenis_beras
        req.query || {}
    ).filters();

    // Mendapatkan semua produk beras yang sudah difilter
    let semuaBeras = await apiFilters.query;
    let filteredProductsCount = semuaBeras.length;

    // Jika data beras kosong, kirimkan array kosong
    if (!semuaBeras || semuaBeras.length === 0) {
        return res.status(200).json({
            filteredProductsCount: 0,
            semuaBeras: [],
        });
    }

    // Mengirimkan semua produk beras yang sudah difilter
    res.status(200).json({
        filteredProductsCount,
        semuaBeras,
    });
});

// Membuat beras baru => /api/web-beras/admin/createberas
export const createBeras = catchAsyncErrors(async (req, res, next) => {
    const { jenis_beras, harga } = req.body;

    // Memeriksa apakah harga per 60 liter valid
    if (!harga || isNaN(harga.per_60_liter) || harga.per_60_liter <= 0) {
        return next(new ErrorHandler("Nilai harga per 60 liter tidak valid. Pastikan nilainya berupa angka yang lebih besar dari 0.", 400));
    }

    // Memeriksa apakah jenis beras yang dimasukkan sudah ada
    const jenisBerasRecord = await jenisBeras.findOne({ name: jenis_beras });

    if (!jenisBerasRecord) {
        return next(new ErrorHandler(`Jenis beras '${jenis_beras}' belum terdaftar. Harap tambahkan jenis beras terlebih dahulu.`, 400));
    }

    // Menghitung harga per 1 liter
    req.body.harga.per_1_liter = Math.round(Number(harga.per_60_liter) / 60);
    req.body.jenis_beras = jenisBerasRecord._id; // Menyimpan ID jenis beras
    req.body.user = req.user._id; // Menyimpan ID pengguna yang membuat produk

    // Membuat data beras baru
    const beras = await Product.create(req.body);

    // Menghitung jumlah beras berdasarkan jenis beras
    const jenisCount = await Product.countDocuments({ jenis_beras: jenisBerasRecord._id });

    // Jika jumlah jenis beras lebih dari 5, hapus data beras yang paling lama
    if (jenisCount > 30) {
        const oldestBeras = await Product.findOne({ jenis_beras: jenisBerasRecord._id }).sort({ createdAt: 1 }); // Urutkan berdasarkan waktu pembuatan (FIFO)
        if (oldestBeras) {
            await Product.deleteOne({ _id: oldestBeras._id });
        }
    }

    // Mem-populate jenis_beras dan hanya mengambil nama jenis beras
    const populatedBeras = await Product.findById(beras._id).populate('jenis_beras', 'name');

    // Mengubah hasil populate menjadi objek dan mengganti 'jenis_beras' dengan 'name'
    const result = populatedBeras.toObject();
    result.jenis_beras = result.jenis_beras.name;

    // Mengirimkan respons setelah beras berhasil dibuat
    res.status(200).json({
        message: "Beras berhasil dibuat.",
        beras: result
    });
});

// Mendapatkan detail produk beras => /api/web-beras/beras/:id
export const getBerasDetails = catchAsyncErrors(async (req, res, next) => {
    // Mencari beras berdasarkan ID dan mem-populate jenis_beras
    const beras = await Product.findById(req.params.id)
        .populate({
            path: 'jenis_beras', // referensi yang akan dipopulasi
            select: '_id name', // pilih hanya field _id dan name
        });

    // Jika beras tidak ditemukan, kirimkan error
    if (!beras) {
        return next(new ErrorHandler("Produk tidak ditemukan", 404));
    }

    // Mengirimkan detail produk beras
    res.status(200).json({
        message: "Detail produk",
        beras,
    });
});

// Memperbarui detail produk => /api/web-beras/admin/beras/:id
export const updateBeras = catchAsyncErrors(async (req, res, next) => {
    // Mencari beras berdasarkan ID dan mem-populate jenis_beras
    const beras = await Product.findById(req.params.id)
        .populate({
            path: 'jenis_beras', // referensi yang akan dipopulasi
            select: '_id name', // pilih hanya field _id dan name
        });

    // Jika beras tidak ditemukan, kirimkan error
    if (!beras) {
        return next(new ErrorHandler("Produk tidak ditemukan", 404));
    }

    // Mengambil harga per 60 liter dari body request atau menggunakan harga lama jika tidak diberikan
    const Harga60L = req.body.harga?.per_60_liter ?? beras.harga.per_60_liter;

    // Memeriksa apakah harga per 60 liter valid
    if (isNaN(Harga60L) || Harga60L <= 0) {
        return next(new ErrorHandler("Nilai harga per 60 liter tidak valid. Pastikan nilainya berupa angka yang lebih besar dari 0.", 400));
    }

    // Menghitung harga per 1 liter
    req.body.harga = req.body.harga || {}; // Pastikan `harga` ada
    req.body.harga.per_60_liter = Harga60L;
    req.body.harga.per_1_liter = Math.round(Number(Harga60L) / 60);

    // Memperbarui data beras
    const updatedBeras = await Product.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    })
        .populate({
            path: 'jenis_beras', // referensi yang akan dipopulasi
            select: '_id name', // pilih hanya field _id dan name
        });

    // Mengirimkan respons setelah produk berhasil diperbarui
    res.status(200).json({
        message: "Produk berhasil diperbarui.",
        beras: updatedBeras,
    });
});

// Menghapus beras => /api/web-beras/beras/:id
export const deleteBeras = catchAsyncErrors(async (req, res, next) => {
    // Mencari beras berdasarkan ID
    const beras = await Product.findById(req.params.id);

    // Jika beras tidak ditemukan, kirimkan error
    if (!beras) {
        return next(new ErrorHandler("Produk tidak ditemukan", 404));
    }

    // Menghapus beras
    await beras.deleteOne();

    // Mengirimkan respons setelah beras berhasil dihapus
    res.status(200).json({
        message: "Produk berhasil dihapus.",
    });
});

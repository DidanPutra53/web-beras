import catchAsyncErrors from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../utils/errorHandler.js";
import jenisBeras from "../models/jenisberasModel.js";
import Product from "../models/berasModel.js";

// Menampilkan semua jenis beras => /api/web-beras/jenisberas
export const getAllJenisBeras = catchAsyncErrors(async (req, res, next) => {
    // Mencari semua data jenis beras
    const JenisBeras = await jenisBeras.find();

    // Jika data jenis beras kosong, kirimkan array kosong
    if (!JenisBeras || JenisBeras.length === 0) {
        return res.status(200).json({ JenisBeras: [] });
    }

    // Mengirimkan respons berisi daftar semua jenis beras
    res.status(200).json({
        JenisBeras,
    });
});


// Menampilkan detail jenis beras berdasarkan ID => /api/web-beras/jenisberas/:id
export const getDetailJenisBeras = catchAsyncErrors(async (req, res) => {
    // Mencari data jenis beras berdasarkan ID
    const jenisBerasDetail = await jenisBeras.findById(req.params.id);

    // Jika data tidak ditemukan, kirim respons error
    if (!jenisBerasDetail) {
        return res.status(404).json({
            success: false,
            message: "Jenis beras tidak ditemukan",
        });
    }

    // Mengirimkan respons berisi detail jenis beras
    res.status(200).json({
        success: true,
        jenisBerasDetail,
    });
});

// Membuat jenis beras baru => /api/web-beras/admin/createjenisberas
export const createJenisBeras = catchAsyncErrors(async (req, res, next) => {
    const { name } = req.body;

    // Periksa apakah jenis beras dengan nama yang sama sudah ada di database
    const existingJenisBeras = await jenisBeras.findOne({ name });

    if (existingJenisBeras) {
        // Jika jenis beras sudah ada, lemparkan error menggunakan ErrorHandler
        return next(new ErrorHandler(`Jenis beras '${name}' sudah ada.`, 400));
    }

    // Membuat objek jenis beras baru dengan nama yang diterima
    const newJenisBeras = new jenisBeras({ name });

    // Menyimpan jenis beras baru ke database
    await newJenisBeras.save();

    // Mengirimkan respons setelah jenis beras berhasil dibuat
    res.status(200).json({
        message: "Jenis beras berhasil dibuat.",
        newJenisBeras,
    });
});

// Menghapus jenis beras => /api/web-beras/admin/jenisberas/:id
export const deleteJenisBeras = catchAsyncErrors(async (req, res, next) => {
    // Mencari jenis beras berdasarkan ID
    const JenisBeras = await jenisBeras.findById(req.params.id);

    // Jika jenis beras tidak ditemukan, kirimkan error
    if (!JenisBeras) {
        return next(new ErrorHandler("Jenis beras tidak ditemukan.", 404));
    }

    // Periksa apakah jenis beras digunakan dalam hargaBerasSchema
    const isUsed = await Product.findOne({ jenis_beras: req.params.id });

    if (isUsed) {
        return next(new ErrorHandler("Jenis beras tidak dapat dihapus karena sedang digunakan.", 400));
    }

    // Menghapus jenis beras jika tidak digunakan
    await JenisBeras.deleteOne();

    // Mengirimkan respons setelah jenis beras berhasil dihapus
    res.status(200).json({
        message: "Jenis beras berhasil dihapus.",
    });
});


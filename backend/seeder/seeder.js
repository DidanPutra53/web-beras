import mongoose from "mongoose";
import Product from "../models/berasModel.js";
import JenisBeras from "../models/jenisberasModel.js";
import semuaBeras from "./data.js";
import dotenv from "dotenv";
dotenv.config({ path: "backend/config/config.env" });

const seedBeras = async () => {
    try {
        await mongoose.connect(process.env.DB_LOCAL_URI);

        // 1. Hapus semua data beras
        await Product.deleteMany();
        console.log("✅ Semua data beras dihapus");

        // 2. Hapus semua jenis beras
        await JenisBeras.deleteMany();
        console.log("✅ Semua jenis beras dihapus");

        // 3. Buat jenis beras dari data seeder (ambil nama unik)
        const namaJenis = [...new Set(semuaBeras.map((item) => item.jenis_beras))];
        const jenisBerasRecords = await JenisBeras.insertMany(
            namaJenis.map((name) => ({ name }))
        );
        console.log(`✅ ${jenisBerasRecords.length} jenis beras dibuat: ${namaJenis.join(", ")}`);

        // 4. Buat mapping nama -> ObjectId
        const jenisMap = {};
        jenisBerasRecords.forEach((jenis) => {
            jenisMap[jenis.name] = jenis._id;
        });

        // 5. Konversi data seeder: ganti nama jenis_beras dengan ObjectId
        const berasData = semuaBeras.map((item) => ({
            ...item,
            jenis_beras: jenisMap[item.jenis_beras],
        }));

        // 6. Insert semua data beras
        await Product.insertMany(berasData);
        console.log(`✅ ${berasData.length} data beras berhasil dimasukkan`);

        process.exit();
    } catch (error) {
        console.log("❌ Error:", error.message);
        process.exit(1);
    }
};

seedBeras();
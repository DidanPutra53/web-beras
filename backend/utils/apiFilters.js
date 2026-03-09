class APIFilters {
    // Konstruktor yang menerima query dan queryStr sebagai parameter
    constructor(query, queryStr) {
        this.query = query; // Menyimpan query (misalnya model Mongoose)
        this.queryStr = queryStr || {}; // Jika queryStr tidak ada, set sebagai objek kosong
    }

    // Fungsi filters utama untuk memulai filter berdasarkan queryStr
    filters() {
        const queryCopy = { ...this.queryStr }; // Salin queryStr agar tidak mengubah aslinya

        // Menambahkan kondisi pencarian berdasarkan queryStr ke query
        this.filterByQueryParams(queryCopy);

        // Kembalikan objek filters untuk query lebih lanjut
        return this;
    }

    // Fungsi ini akan mengatur query berdasarkan parameter queryStr yang diberikan
    filterByQueryParams(queryCopy) {
        // Filter berdasarkan jenis beras (parameter jenis_beras)
        if (queryCopy.jenis_beras) {
            this.query = this.query.find({
                jenis_beras: queryCopy.jenis_beras // Filter berdasarkan jenis beras
            });
            delete queryCopy.jenis_beras; // Hapus parameter jenis_beras agar tidak digunakan lagi
        }

        // Filter berdasarkan harga per 60 liter (misalnya dengan rentang harga)
        if (queryCopy.harga_min || queryCopy.harga_max) {
            const hargaFilter = {}; // Inisialisasi objek filter harga
            // Jika harga_min ada, tambahkan kondisi harga lebih besar atau sama dengan harga_min
            if (queryCopy.harga_min) hargaFilter['harga.per_60_liter'] = { $gte: queryCopy.harga_min };
            // Jika harga_max ada, tambahkan kondisi harga lebih kecil atau sama dengan harga_max
            if (queryCopy.harga_max) hargaFilter['harga.per_60_liter'] = { ...hargaFilter['harga.per_60_liter'], $lte: queryCopy.harga_max };
            this.query = this.query.find(hargaFilter); // Terapkan filter harga ke query
            delete queryCopy.harga_min; // Hapus parameter harga_min
            delete queryCopy.harga_max; // Hapus parameter harga_max
        }

        // Filter berdasarkan tanggal (misalnya, rentang tanggal)
        if (queryCopy.tanggal_min || queryCopy.tanggal_max) {
            const tanggalFilter = {}; // Inisialisasi objek filter tanggal
            // Jika tanggal_min ada, tambahkan kondisi tanggal lebih besar atau sama dengan tanggal_min
            if (queryCopy.tanggal_min) tanggalFilter['tanggal'] = { $gte: new Date(queryCopy.tanggal_min) };
            // Jika tanggal_max ada, tambahkan kondisi tanggal lebih kecil atau sama dengan tanggal_max
            if (queryCopy.tanggal_max) tanggalFilter['tanggal'] = { ...tanggalFilter['tanggal'], $lte: new Date(queryCopy.tanggal_max) };
            this.query = this.query.find(tanggalFilter); // Terapkan filter tanggal ke query
            delete queryCopy.tanggal_min; // Hapus parameter tanggal_min
            delete queryCopy.tanggal_max; // Hapus parameter tanggal_max
        }
    }
}

export default APIFilters;

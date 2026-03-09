// Fungsi ini digunakan untuk menangani error secara otomatis pada fungsi controller
export default (controllerFunction) => (req, res, next) => 
    // Mengembalikan promise yang menangani eksekusi controllerFunction
    // Jika berhasil, melanjutkan ke request berikutnya
    Promise.resolve(controllerFunction(req, res, next))
    // Jika terjadi error, akan langsung diteruskan ke middleware 'next' untuk ditangani
    .catch(next);

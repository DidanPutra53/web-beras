// Membuat token dan menyimpannya di cookie
export default (user, statusCode, res) => {

  // Membuat JWT token menggunakan metode getJwtToken() dari model user
  const token = user.getJwtToken();

  // Menetapkan opsi untuk cookie (kedaluwarsa dan keamanan)
  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRATION * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    sameSite: process.env.COOKIE_SECURE === 'false' ? 'Lax' : (process.env.NODE_ENV === 'DEVELOPMENT' ? 'Lax' : 'None'),
    secure: process.env.NODE_ENV !== 'DEVELOPMENT' && process.env.COOKIE_SECURE !== 'false'
  }; // Hanya menggunakan HTTPS jika dalam mode production

  // Mengirimkan token dalam respons sebagai cookie dan menyertakannya dalam respons JSON
  res.cookie("token", token, options).status(statusCode).json({
    token // Mengembalikan token dalam badan respons JSON
  })
}

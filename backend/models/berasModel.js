import mongoose from 'mongoose';

// Skema dan model
const hargaBerasSchema = new mongoose.Schema({
  tanggal: {
    type: Date,
    required: [true, 'Harap masukan tanggal']
  },
  jenis_beras: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JenisBeras',
    required: true,// Pilihan enum
  },
  harga: {
    per_60_liter: {
      type: Number,
      required: true,
    },
    per_1_liter: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
},
  {
    timestamps: true,
  },
);

// Buat model produk berdasarkan schema
export default mongoose.model("Product", hargaBerasSchema);
import mongoose from "mongoose";

const jenisBerasSchema = new mongoose.Schema({
    name:{
        type: String,
        required: [true, "Jenis beras is required"],
        unique: true,
    }

},
)

export default mongoose.model("JenisBeras", jenisBerasSchema);
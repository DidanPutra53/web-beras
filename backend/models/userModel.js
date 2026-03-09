import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, "Username is required"],
            unique: true,
            minlength: 6,
            maxlength: 20
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 6,
            select: false
        },
        avatar: {
            public_id: String,
            url: String
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },
        tokenVersion: {
            type: Number,
            default: 0
        },
        failedLoginAttempts: {
            type: Number,
            default: 0
        },
        lockUntil: {
            type: Date
        },
        lastLogin: {
            type: Date
        },
        resetPasswordToken: String,
        resetPasswordExpires: Date
    },
    {
        timestamps: true,
    }
)

//Encrypting the password before saving the user
userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);

    next();
});

userSchema.methods.getJwtToken = function () {
    return jwt.sign({ id: this._id, v: this.tokenVersion }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_TIME
    })
}

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
}

export default mongoose.model("User", userSchema);
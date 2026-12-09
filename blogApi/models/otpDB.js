import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
    {
        email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        otphash: { type: String, required: true },
        expiresAt: { type: Date, required: true },
        attemts: { type: Number, required: true, default: 0 }
    },
    {
        timestamps: true
    }
);

const OTP = mongoose.model("OTP", otpSchema);
export default OTP;


import crypto from "node:crypto";
import bcrypt from "bcrypt";
import User from "../models/usersDB.js";
import Session from "../models/sessionDB.js";
import OTP from "../models/otpDB.js";
import { sendOtpEmail } from "./sendService.js";
import AppError from "../utils/AppError.js"

export async function register({ name, username, email, password }) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw new AppError("User Already Exist", 409);
    }

    const hashPassword = await bcrypt.hash(password, 12);
    const newUser = await User.create({
        name,
        username,
        email,
        hashPassword
    });

    return newUser;
}

export async function login({ email, password }) {
    const user = await User.findOne({ email });
    if (!user) {
        throw new AppError("Invalid Email", 401);
    }

    // blocks banned users
    if (user.isBanned) {
        throw new AppError("This account is banned. Contact support.", 403);
    }

    const isPasswordValid = await bcrypt.compare(password, user.hashPassword);
    if (!isPasswordValid) {
        throw new AppError("Invalid Password", 401);
    }

    return { user };
}

export async function requestOtp(email) {

    // Generate a random 4-digit OTP
    const otp = crypto.randomInt(1000, 10000).toString();
    const otphash = await bcrypt.hash(otp.toString(), 12);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    // Delete any existing OTP for this user before creating a new one
    await OTP.deleteMany({ email });

    // Save OTP to DB (auto-expires in 5 min)
    await OTP.create({
        email,
        otphash,
        expiresAt,
        attempts: 0
    });

    // Send OTP via Nodemailer
    await sendOtpEmail(email, otp)
    return { email, otp };
}

export async function verifyOtp({ email, otp }) {
    // Find matching OTP record
    const otpRecord = await OTP.findOne({ email });
    if (!otpRecord) {
        throw new AppError("Invalid or expired OTP", 400);
    }

    // Check expiration
    if (new Date() > otpRecord.expiresAt) {
        await OTP.deleteOne({ _id: otpRecord._id });
        throw new AppError("OTP has expired", 400);
    }

    // Verify bcrypt hash
    const isOtpValid = await bcrypt.compare(otp.toString(), otpRecord.otphash);
    if (!isOtpValid) {
        throw new AppError("Invalid OTP", 400);
    }

    // Delete OTP so it cannot be reused
    await OTP.deleteOne({ _id: otpRecord._id });

    const user = await User.findOne({ email });
    if (!user) {
        throw new AppError("User not found", 404);
    }

    // Create token and session-
    const token = crypto.randomBytes(32).toString("hex");
    const session = await Session.create({
        token,
        userId: user._id,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });

    return { token };
}

const authService = {
    register,
    login,
    requestOtp,
    verifyOtp
};

export default authService;

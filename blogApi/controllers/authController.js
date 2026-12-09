import authService from "../Services/authService.js";
import Session from "../models/sessionDB.js";
import crypto from "node:crypto"
import Config from "../config/env.js";

//Development only login - skip otp verification-
async function bypassOtp(res, user) {
    const token = crypto.randomBytes(32).toString("hex");
    const session = await Session.create({
        token,
        userId: user._id,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });
    res.cookie("sid", token, {
        signed: true,
        httpOnly: true,
        secure: Config.CookieSecure,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    });
    return res.status(200).json({ message: "Logged in successfully in dev mode." });

}


export async function register(req, res) {

    const { name, username, email, password } = req.body;
    if (!name || !username || !email || !password) {
        return res.status(400).json({ message: "All fields are required to register" });
    }

    await authService.register({ name, username, email, password });
    return res.status(201).json({ message: "User registered" });
}


export async function login(req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const { user } = await authService.login({ email, password });
    Config.IsProduction ? await otpRequest(res, user) : await bypassOtp(res, user)

}

export async function otpRequest(res, user) {
    await authService.requestOtp(user.email);
    return res.status(200).json({
        message: "OTP sent to your email. Please verify to complete login.",
        email: user.email
    });
}

// Verify OTP & Issue Session Cookie
export async function verifyOtp(req, res) {
    const { email, otp } = req.body;
    if (!email || !otp) {
        return res.status(400).json({ message: "Email ID and OTP are required" });
    }

    const { token } = await authService.verifyOtp({ email, otp });
    res.cookie("sid", token, {
        signed: true,
        httpOnly: true,
        secure: Config.CookieSecure,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    });
    return res.status(200).json({ message: "2FA verified! Logged in successfully." });
}

export async function logout(req, res) {
    const sid = req.signedCookies.sid;
    if (!sid) {
        return res.status(400).json({ message: "Invalid Cookie" });
    }

    await Session.findOneAndDelete({ token: sid }); // deletes THIS specific session
    res.clearCookie("sid");
    return res.status(200).json({ message: "User logged out" });
}

export async function logoutAll(req, res) {
    await Session.deleteMany({ userId: req.user._id }); // deletes all sessions for THIS user
    res.clearCookie("sid");
    return res.status(200).json({ message: "User logged out of All devices" });
}

export function me(req, res) {
    const User = req.user;
    return res.status(200).json({ message: "logged in ", User })
}


export default {
    register,
    login,
    logout,
    verifyOtp,
    logoutAll,
    me
}


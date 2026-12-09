import nodemailer from "nodemailer";
import Config  from "../config/env.js";
import AppError from "../utils/AppError.js";

export async function sendOtpEmail(toEmail, otp) {
    try {
        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 587,
            secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
            auth: {
                user: Config.EmailUser,
                pass: Config.EmailPass,
            },
        })

        const mailOptions = {
            from: Config.EmailUser,
            to: toEmail,
            subject: "Your 2FA Login OTP Code",
            html: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Two-Factor Authentication</h2>
                <p>Use the following 6-digit code to complete your login:</p>
                <h1 style="letter-spacing: 5px; color: #4F46E5;">${otp}</h1>
                <p>This code is valid for <b>5 minutes</b>. Do not share it with anyone.</p>
            </div>` };

        return await transporter.sendMail(mailOptions);
    }

    catch (err) {
        console.error("[Email Service Error]:", err.message); // Log real error for dev
        throw new AppError("Failed to send OTP email. Please try again later.", 503); // Client error
    }
}


import jwt from "jsonwebtoken";
import Config from "../config/env.js";
import AppError from "../utils/AppError.js";

export const generateToken = (payload) => {
    // Secret key used to sign the JWT.
    const secret = Config.JWTSecret;
    if (!secret) {
            throw new AppError("Invalid JWT secret", );
    }

    // Create and sign the token.
    const token = jwt.sign( payload, secret, {algorithm: "HS256", expiresIn: "15m"} );
    return token;
};





import jwt from "jsonwebtoken"
import AppError from "../utils/AppError.js";
import Config from "../config/env.js";

export default async function requireAuth (req, res, next) {
    const authHeader = req.headers.authorization
    if(!authHeader) throw new AppError("Authorization header is required", 401);
    const [schema, token] = authHeader.split(" ")
    if (!token || schema !== "Bearer") throw new AppError("Invalid token, Please sign in again.", 401);

    const decoded = jwt.verify(token, Config.JWTSecret);
    if(!decoded) throw new AppError("Invalid token, Please sign in again.", 401);
    req.user = {userId: decoded.id, email: decoded.email};
    next()

}


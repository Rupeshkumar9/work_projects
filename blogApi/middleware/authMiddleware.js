import Session from "../models/sessionDB.js";
import User from "../models/usersDB.js";
import AppError from "../utils/AppError.js";

export async function authMiddleware(req, res, next) {
    const sid = req.signedCookies.sid;
    if (!sid) {
        throw new AppError("Please login first", 401);
    }

    const session = await Session.findOne({ token: sid });

    // Check if session exists
    if (!session) {
        res.clearCookie("sid");
        throw new AppError("Invalid session, please login again", 401);
    }

    // Check if session is expired -> Clear cookie
    if (new Date() > session.expiresAt) {
        res.clearCookie("sid");
        throw new AppError("Session expired, please login again", 401);
    }

    // Fetch user and attach to req.user
    const user = await User.findById(session.userId).select("-hashPassword");
    if (!user) {
        await Session.deleteOne({ _id: session._id });
        res.clearCookie("sid");
        throw new AppError("User no longer exists", 401);
    }

    // block the banned users
    if (user.isBanned) {
        res.clearCookie("sid");
        throw new AppError("Your account has been suspended. Contact support.", 403);
    }

    req.user = user;
    req.session = session;
    next();
}

export default authMiddleware;
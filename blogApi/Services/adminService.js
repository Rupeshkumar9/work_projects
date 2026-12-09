import User from "../models/usersDB.js";
import Session from "../models/sessionDB.js";
import AppError from "../utils/AppError.js";

export async function getAllUsers() {
    const users = await User.find().select("-hashPassword");
    return users;
}

export async function updateRole({ targetUserId, role, currentUserId }) {
    if (!["user", "admin"].includes(role)) {
        throw new AppError("Invalid role. Role must be 'user' or 'admin'", 400);
    }

    if (String(targetUserId) === String(currentUserId) && role !== "admin") {
        throw new AppError("You cannot demote your own admin account", 400);
    }

    const user = await User.findByIdAndUpdate(
        targetUserId,
        { role },
        { new: true }
    ).select("-hashPassword");

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return { message: `User role updated to ${role}`, user };
}

export async function banUser({ targetUserId, currentUserId }) {
    if (String(targetUserId) === String(currentUserId)) {
        throw new AppError("You cannot ban your own account", 400);
    }

    const user = await User.findByIdAndUpdate(
        targetUserId,
        { isBanned: true },
        { new: true }
    ).select("-hashPassword");

    if (!user) {
        throw new AppError("User not found", 404);
    }

    // Immediately revoke all active sessions for this banned user
    await Session.deleteMany({ userId: targetUserId });

    return { message: `User ${user.username} has been banned and logged out`, user };
}

export async function unbanUser({ targetUserId }) {
    const user = await User.findByIdAndUpdate(
        targetUserId,
        { isBanned: false },
        { new: true }
    ).select("-hashPassword");

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return { message: `User ${user.username} has been unbanned`, user };
}

const adminService = {
    getAllUsers,
    updateRole,
    banUser,
    unbanUser
};

export default adminService;


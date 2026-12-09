import adminService from "../Services/adminService.js";
import AppError from "../utils/AppError.js";

export async function getAllUsers(_req, res) {
    const users = await adminService.getAllUsers();
    return res.status(200).json({ users });
}

export async function updateRole(req, res) {
    const { userId } = req.params;
    const { role } = req.body;

    if (!role) {
        throw new AppError("Role is required", 400);
    }

    const result = await adminService.updateRole({
        targetUserId: userId,
        role,
        currentUserId: req.user._id
    });

    return res.status(200).json(result);
}

export async function banUser(req, res) {
    const { userId } = req.params;

    const result = await adminService.banUser({
        targetUserId: userId,
        currentUserId: req.user._id
    });

    return res.status(200).json(result);
}

export async function unbanUser(req, res) {
    const { userId } = req.params;

    const result = await adminService.unbanUser({
        targetUserId: userId
    });

    return res.status(200).json(result);
}

export default {
    getAllUsers,
    updateRole,
    banUser,
    unbanUser
};

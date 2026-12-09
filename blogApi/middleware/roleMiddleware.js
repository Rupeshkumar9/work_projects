import AppError from "../utils/AppError.js";

export function authorizeRoles(...allowedRoles) {
    return (req, _res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            throw new AppError("Forbidden: You do not have permission to perform this action", 403);
        }
        next();
    };
}

export default authorizeRoles;

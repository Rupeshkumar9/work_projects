import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import adminController from "../controllers/adminController.js";

const router = express.Router();

// Guard all admin routes with authMiddleware AND authorizeRoles("admin")
router.use(authMiddleware, authorizeRoles("admin"));

// User management
router.get("/users", adminController.getAllUsers);
router.patch("/users/:userId/role", adminController.updateRole);
router.patch("/users/:userId/ban", adminController.banUser);
router.patch("/users/:userId/unban", adminController.unbanUser);

export default router;


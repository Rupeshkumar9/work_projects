import express from "express";
import user from "./authRoutes.js";
import blog from "./blogRoutes.js";
import admin from "./adminRoutes.js";

const router = express.Router();
router.use("/auth", user);
router.use("/blogs", blog);
router.use("/admin", admin);

export default router;

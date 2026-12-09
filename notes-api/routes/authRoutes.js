import express from "express"
import auth from "../controller/authController.js"
import requireAuth from "../middleware/authMiddleware.js"

const router = express.Router();

router.post("/register", auth.register)
router.post("/login", auth.login)
router.get("/me", requireAuth, auth.getMe)

export default router



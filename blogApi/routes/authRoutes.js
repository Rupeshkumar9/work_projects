import express from "express"
import authController from "../controllers/authController.js"
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

// register 
router.post("/register", authController.register)

// login
router.post("/login", authController.login)

//verify otp
router.post("/verify-otp", authController.verifyOtp);

// logout
router.post("/logout", authController.logout)

router.post("/logout-all", authMiddleware, authController.logoutAll)

router.get("/me", authMiddleware, authController.me)

export default router


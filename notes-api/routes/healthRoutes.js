import express from "express"
import health from "../controller/healthController.js"

const router = express.Router();

router.get("/", health.checkHealth)

export default router



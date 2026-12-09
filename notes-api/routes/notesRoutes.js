import express from "express"
import notes from "../controller/notesController.js"
import requireAuth from "../middleware/authMiddleware.js"

const router = express.Router();

router.get("/", requireAuth, notes.getNotes)
router.get("/:id", requireAuth, notes.noteById)

router.post("/create", requireAuth, notes.noteCreate)

router.put("/:id", requireAuth, notes.notesUpdate)
router.delete("/:id", requireAuth, notes.notesDelete)

router.patch("/:id/pin", requireAuth, notes.togglePin)

export default router




import express from "express";
import authMiddleware from '../middleware/authMiddleware.js'
import { uploadSingle } from "../middleware/uploadMiddleware.js"
import blogController from "../controllers/blogController.js"

const router = express.Router()

// GET blogs
router.get("/", blogController.getAllBlogs);

// GET blogs by Search
router.get("/search", blogController.search);


// GET blogs by id
// Dynamic route
router.get("/:blogId", blogController.blogById);

// Create a Blog
router.post("/create", authMiddleware, uploadSingle, blogController.createBlog);

// update blog -> PATCH
router.patch("/:blogId", authMiddleware, uploadSingle, blogController.blogUpdate);

// Delete a blog -> DELETE
router.delete("/:blogId", authMiddleware, blogController.blogDelete);


// Likes  
router.post("/:blogId/likes", authMiddleware, blogController.like);

// Unlike
router.post("/:blogId/unlikes", authMiddleware, blogController.unlike);

// Add Comment - POST
router.post("/:blogId/comment", authMiddleware, blogController.addComment);

// get Comments - Get
router.get("/:blogId/comment/",  blogController.getComment);

// Update a comment -> patch
router.patch("/:blogId/comment/:commentId", authMiddleware, blogController.updateComment);

// Delete a comment -> DELETE
router.delete("/:blogId/comment/:commentId", authMiddleware, blogController.deleteComment);

export default router


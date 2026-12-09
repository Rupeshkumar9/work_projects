import Blog from "../models/blogsDB.js";
import blogService from "../Services/blogService.js";
import AppError from "../utils/AppError.js";

// Read-only queries kept directly in the controller
export async function getAllBlogs(_req, res) {
    const blogsData = await Blog.find();
    return res.json(blogsData);
}

export async function blogById(req, res) {
    const { blogId } = req.params;
    const blog = await Blog.findById(blogId);

    if (!blog) {
        throw new AppError("Blog not found", 404)
    }

    return res.status(200).json(blog);
}


export async function search(req, res) {
    const { s } = req.query;
    const blog = await Blog.find();
    const filteredBlogs = blog.filter((b) => {
        return (
            b.title.toLowerCase().includes((s || "").toLowerCase()) ||
            b.content.toLowerCase().includes((s || "").toLowerCase())
        );
    });

    return res.status(200).json(filteredBlogs);
}

// Controller functions delegating business logic to blogService
export async function createBlog(req, res) {

    const { title, content } = req.body;

    if (!title || !content) {
        throw new AppError("All fields are required", 400)
    }

    const newBlog = await blogService.createBlog({
        author: req.user.username,
        title,
        content,
        file: req.file
    });

    return res.status(201).json({
        message: "Blog created successfully",
        blog: newBlog
    });

}

export async function blogUpdate(req, res) {

    const { blogId } = req.params;
    const { title, content } = req.body;

    const result = await blogService.blogUpdate({
        blogId,
        userId: req.user._id,
        username: req.user.username,
        title,
        content,
        file: req.file
    });

    return res.status(200).json(result);
}

export async function blogDelete(req, res) {

    const { blogId } = req.params;
    const result = await blogService.blogDelete({
        blogId,
        user: req.user
    });

    return res.status(200).json(result);

}

export async function like(req, res) {

    const { blogId } = req.params;
    const result = await blogService.like({
        blogId,
        userId: req.user._id
    });

    return res.status(200).json(result);
}

export async function unlike(req, res) {

    const { blogId } = req.params;
    const result = await blogService.unlike({
        blogId,
        userId: req.user._id
    });

    return res.status(200).json(result);
}

export async function getComment(req, res) {
    const { blogId } = req.params;
    const blog = await Blog.findById(blogId);

    if (!blog) {
        throw new AppError("Blog not found", 404)
    }

    return res.json(blog.comments);
}


export async function addComment(req, res) {
    const { blogId } = req.params;
    const { text } = req.body;

    if (!text) {
        throw new AppError("All fields are required", 400)
    }

    const result = await blogService.addComment({
        blogId,
        user: req.user,
        text
    });

    return res.status(201).json(result);
}

export async function updateComment(req, res) {

    const { blogId, commentId } = req.params;
    const { text } = req.body;

    const result = await blogService.updateComment({
        blogId,
        commentId,
        user: req.user,
        text
    });

    return res.status(200).json(result);
}

export async function deleteComment(req, res) {
    const { blogId, commentId } = req.params;
    const result = await blogService.deleteComment({
        blogId,
        commentId,
        user: req.user
    });

    return res.status(200).json(result);
}


export default {
    getAllBlogs,
    blogById,
    createBlog,
    blogUpdate,
    blogDelete,
    search,
    like,
    unlike,
    addComment,
    getComment,
    updateComment,
    deleteComment
}



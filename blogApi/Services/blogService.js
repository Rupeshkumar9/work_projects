import Blog from "../models/blogsDB.js";
import { uploadToCloudinary, deleteFromCloudinary } from "./cloudinaryService.js";
import AppError from "../utils/AppError.js"

// Helper: deletes the image from either Cloudinary or local disk
async function removeImage(imageObj) {
    if (!imageObj || !imageObj.url) return;
    await deleteFromCloudinary(imageObj.public_id);
}

// Helper: handles uploading an image based on environment
async function handleImageUpload(file) {
    if (!file) return { url: null, public_id: null };
    const result = await uploadToCloudinary(file.buffer);
    return { url: result.url, public_id: result.public_id };
}


export async function createBlog({ author, title, content, file }) {
    const image = await handleImageUpload(file)
    const newBlog = {
        author,
        title,
        content,
        likes: [],
        unlikes: [],
        comments: [],
        image
    };

    const createdBlog = await Blog.create(newBlog);
    return createdBlog;
}

export async function blogUpdate({ blogId, userId, username, title, content, file }) {
    const existingBlog = await Blog.findById(blogId);
    if (!existingBlog) {
        throw new AppError("Blog not found", 404);
    }


    //  Authorize: Only author can update the blog
    if (String(existingBlog.author) !== username) {
        throw new AppError("Unauthorized to update this blog", 403);
    }

    //  Prepare fields to update
    const updateFields = {};
    if (title !== undefined) updateFields.title = title;
    if (content !== undefined) updateFields.content = content;

    // Handle optional image replacement
    if (file) {
        // Delete the previous image from Cloudinary or local disk
        await removeImage(existingBlog.image);
        // Upload and store the new image
        updateFields.image = await handleImageUpload(file);
    }

    //  Update document in MongoDB
    const updatedBlog = await Blog.findByIdAndUpdate(
        blogId,
        { $set: updateFields },
        { new: true }
    );

    return {
        message: "Blog Updated",
        blog: updatedBlog
    };
}

export async function blogDelete({ blogId, user }) {
    const existingBlog = await Blog.findById(blogId);
    if (!existingBlog) {
        throw new AppError("Blog not found", 404);
    }

    const isOwner = String(existingBlog.author) === user.username;
    const isAdmin = user.role === "admin";
    if (!isOwner && !isAdmin) {
        throw new AppError("Unauthorized to delete this blog", 403);
    }

    // Clean up image from Cloudinary or local disk
    await removeImage(existingBlog.image);
    await Blog.findByIdAndDelete(blogId);
    return { message: "Deleted a blog" };
}

export async function like({ blogId, userId }) {
    const blog = await Blog.findById(blogId);
    if (!blog) {
        throw new AppError("Blog not found", 404);
    }

    const alreadyLiked = blog.likes.includes(userId);
    if (alreadyLiked) {
        throw new AppError("You already liked this blog", 409);
    }

    // Add to likes, remove from unlikes atomically
    const updatedBlog = await Blog.findByIdAndUpdate(
        blogId,
        {
            $addToSet: { likes: userId },
            $pull: { unlikes: userId }
        },
        { new: true }
    );

    return {
        message: "Liked a Blog",
        Likedcount: updatedBlog.likes.length,
        Unlikedcount: updatedBlog.unlikes.length
    };
}

export async function unlike({ blogId, userId }) {
    const blog = await Blog.findById(blogId);
    if (!blog) {
        throw new AppError("Blog not found", 404);
    }

    const alreadyUnliked = blog.unlikes.includes(userId);
    if (alreadyUnliked) {
        throw new AppError("You already unliked this blog", 409);
    }

    // Add to unlikes, remove from likes atomically
    const updatedBlog = await Blog.findByIdAndUpdate(
        blogId,
        {
            $addToSet: { unlikes: userId },
            $pull: { likes: userId }
        },
        { new: true }
    );

    return {
        message: "Unliked a Blog",
        Likedcount: updatedBlog.likes.length,
        Unlikedcount: updatedBlog.unlikes.length
    };
}

export async function addComment({ blogId, user, text }) {
    const blog = await Blog.findById(blogId);
    if (!blog) {
        throw new AppError("Blog not found", 404);
    }

    await Blog.findByIdAndUpdate(
        blogId,
        {
            $push: { comments: { user: user._id, username: user.username, text } }
        },
        { new: true }
    );

    return { message: "Comment added" };
}

export async function updateComment({ blogId, commentId, user, text }) {
    const blog = await Blog.findOne({ _id: blogId }, {
        comments: { $elemMatch: { _id: commentId, user: user._id } }
    });

    if (!blog) {
        throw new AppError("Blog not found", 404);
    }

    if (blog.comments.length === 0) {
        throw new AppError("comment not found or unauthorized to update", 401);
    }

    await Blog.updateOne(
        { _id: blogId, "comments._id": commentId },
        { $set: { "comments.$.text": text.trim() } }
    );


    return { message: "Comment Updated" };
}


export async function deleteComment({ blogId, commentId, user }) {
    const blog = await Blog.findOne({ _id: blogId }, { comments: { $elemMatch: { _id: commentId }} });

    if (!blog) {
        throw new AppError("Blog not found", 404);
    }

    const comment = blog.comments?.[0];
    if (!comment) {
        throw new AppError("Comment not found", 404);
    }

        const isCommentWriter = String(comment.user) === String(user._id);
    const isBlogAuthor = String(blog.author) === user.username;
    const isAdmin = user.role === "admin";

    // comment wriiter or blogsithor or admin anyone of the three can delete the comment 
    if (!isCommentWriter && !isBlogAuthor && !isAdmin) {
        throw new AppError("Unauthorized to delete this comment", 403);
    }

    await Blog.updateOne(
        { _id: blogId },
        { $pull: { comments: { _id: commentId } } }
    );

    return { message: "Comment deleted successfully", blog };
}

const blogService = {
    createBlog,
    blogUpdate,
    blogDelete,
    like,
    unlike,
    addComment,
    updateComment,
    deleteComment,
};

export default blogService;

import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
    {
        // reference the user_id to each comment.
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
        username: { type: String, required: true, trim: true},
        text: { type: String, required: true, trim: true}
    },
    { timestamps: true }
);

const blogSchema = new mongoose.Schema(
    {
        // Reference to the user who created the blog
        author: { type: String, required: true, trim: true},
        title: { type: String, required: true, trim: true },
        content: { type: String, required: true, trim: true},

        // Simple arrays of user ObjectIds, with user reference
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
        unlikes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
        comments: [commentSchema],
        image: {
            url: { type: String, default: null },
            public_id: { type: String, default: null } // null for local development images, populated in Cloudinary     
        }
    },
    {
        timestamps: true
    }
);

const Blog = mongoose.model("Blog", blogSchema);
export default Blog;



import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        // No manual userId needed! MongoDB handles _id automatically.
        name: { type: String, required: true, trim: true },
        username: { type: String, required: true, unique: true, trim: true },
        email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        hashPassword: { type: String, required: true },
        role: { type: String, enum: ["user", "admin"], default: "user" },
        isBanned: { type: Boolean, default: false }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);
export default User;



import mongoose from "mongoose"

const userSchema = mongoose.Schema({
    name: {type: String, required: true, trim: true},
    username: {type: String, required: true, unique: true, trim: true},
    email: {type: String, required: true, unique: true, trim: true},
    hashPassword:{type: String, required: true, select: false}
}, {timestamps: true});

const User = mongoose.model("User", userSchema);
export  default  User;


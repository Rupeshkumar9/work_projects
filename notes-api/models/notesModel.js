import mongoose from "mongoose"

const notesSchema = mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120},
    content: {type: String, required: [true, "Content is required"], trim: true},
    tags: {type: String, trim: true},
    isPinned: {type: Boolean, default: false},

}, {timestamps: true});

const Notes = mongoose.model("Notes", notesSchema);
export default  Notes;




import Notes from "../models/notesModel.js"
import AppError from "../utils/AppError.js"

async function getNotes(req, res) {
    const notes = await Notes.find({ userId: req.user.userId })
                             .sort({createdAt: -1})
                             .lean();

    if (!notes) {
        throw new AppError("No Notes Found", 404)
    }
    res.status(200).json({success: true, data: notes })
}


async function noteById(req, res) {
    const id = req.params.id;
    // check the specific note with ownership validation
    const note = await Notes.findOne({ _id: id, userId: req.user.userId })
    if (!note) {
        throw new AppError("Notes not Found or Unauthorized", 403)
    }

    res.status(200).json({success: true, data: note })
}

async function noteCreate(req, res) {

    const { title, content, tags } = req.body
    if (!title, !content, !tags) {
        throw new AppError("All fields required", 400)
    }

    const note = await Notes.create({userId: req.user.userId, title, content, tags })
    res.status(200).json({success: true, message: "Notes created Sucessfully", Data: note })
}


async function notesUpdate(req, res) {
    const id = req.params.id
    const {title, content, tags} = req.body
    if (!title || !content || !tags) {
        throw new AppError("All fields required", 400)
    }

    const note = await Notes.updateOne({ _id: id, userId: req.user.userId }, { $set: { title, content, tags } })
    res.status(200).json({success: true, message: "Note Updated Sucessfully", Data: note })
}

async function togglePin(req, res) {
    const id = req.params.id;

    const note = await Notes.findOneAndUpdate(
        { _id: id, userId: req.user.userId },
        [{ $set: { isPinned: { $not: "$isPinned" } } }],
        { new: true, updatePipeline: true }
    );

    if (!note) throw new AppError("Note not found", 404);
    res.status(200).json({success: true, message: "Pin status updated", data: note });
}

async function notesDelete(req, res) {
    const id = req.params.id;
    const deletedNote = await Notes.deleteOne({ _id: id, userId: req.user.userId })
    if (!deletedNote) {
        throw new AppError("No Notes Found or Unauthorized", 403)
    }

    res.status(200).json({success: true, message: "Note Deleted Sucessfully", data: deletedNote })

}

export default {
    getNotes,
    noteById,
    noteCreate,
    notesUpdate,
    togglePin,
    notesDelete
}


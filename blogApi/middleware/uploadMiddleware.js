import multer from "multer"; 
import AppError from '../utils/AppError.js'

const storage = multer.memoryStorage()

const fileFilter = (_req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new AppError("Invalid file type. Only JPEG, PNG, WEBP, and GIF are allowed.", 400), false);
    }
};


export const uploadSingle = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
}).single("image");



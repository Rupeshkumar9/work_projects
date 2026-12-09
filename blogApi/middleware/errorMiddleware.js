export default function errorHandler(err, _req, res, _next) {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // Mongoose: Invalid ObjectId (CastError), eg- user visits /api/blogs/invalid-id-123
    if (err.name === "CastError") {
        statusCode = 400;
        message = `Invalid format for '${err.path}': "${err.value}"`;
    }

    // MongoDB: Duplicate Key Error (code 11000), eg- registering an email that already exists
    if (err.code === 11000) {
        statusCode = 409;
        const duplicateField = Object.keys(err.keyValue || {})[0] || "field";
        const duplicateValue = err.keyValue ? err.keyValue[duplicateField] : "";
        message = `A record with ${duplicateField} '${duplicateValue}' already exists`;
    }

    // Mongoose: Validation Error, eg- a schema required field is missing or violates schema constraints
    if (err.name === "ValidationError") {
        statusCode = 400;
        // Collect all validation error messages into one clean string
        message = Object.values(err.errors)
            .map((e) => e.message)
            .join(". ");
    }

    // multer file upload error
    if (err.name === "MulterError") {
        statusCode = 400;
        message = err.code === "LIMIT_FILE_SIZE" ? "File size exceeds 5MB limit" : err.message;
    }


    if (statusCode >= 500 && !err.isOperational) {
        console.error("💥 Server Error:", err);
        message = "Something went wrong on our end. Please try again later.";
    }


    // Send clean, uniform JSON response
    res.status(statusCode).json({
        success: false,
        message,
        // Only show stack trace in development
        stack: process.env.NODE_ENV === "production" ? undefined : err.stack
    });
}



export default class AppError extends Error {
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true; // Stamped on all your custom errors
        Error.captureStackTrace(this, this.constructor); // Cleans the stack trace
    }
}



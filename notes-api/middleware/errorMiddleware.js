import Config from "../config/env.js";

const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";

  // Handle invalid JSON payload from client
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON payload in request body.";
  }

  // Hide technical details in production for unexpected (500) errors
  if (Config.IsProduction && !err.isOperational) {
    console.error(`[CRITICAL ERROR] ${req.method} ${req.url}:`, err);
    message = "Something went wrong on our end. Please try again later.";
  }

  // 3. Send structured response
  res.status(statusCode).json({
    success: false,
    status: statusCode,
    message,
    stack: Config.IsProduction ? undefined : err.stack
  });
};

export default errorHandler;


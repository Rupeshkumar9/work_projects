import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
import Config  from "./config/env.js";

// Connect to Database first
await connectDB().catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1); // Stop server immediately if DB fails
});

// Start HTTP Server only after DB is ready
const server = app.listen(Config.PORT, () => {
    console.log(`🚀 Server started at http://localhost:${Config.PORT}`);
});

// Graceful Shutdown (Optional Best Practice)
process.on("SIGINT", async () => {
    console.log("\nShutting down gracefully...");
    server.close(() => {
        console.log("HTTP server closed.");
        process.exit(0);
    });
});


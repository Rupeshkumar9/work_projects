import "dotenv/config";
import app from "./app.js";
import Config  from "./config/env.js";
import connectDB from "./config/db.js";

 
// DB connect
await connectDB().catch((err) => {
    console.log("Failed to connect", err)
})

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




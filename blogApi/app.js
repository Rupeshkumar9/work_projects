import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import Config  from "./config/env.js";
import Router from "./routes/index.js"
import errorHandler  from "./middleware/errorMiddleware.js"
import AppError from "./utils/AppError.js";

const app = express();

// security header
app.use(helmet());
//  CORS (Allows frontend requests)
app.use(cors({ origin: true, credentials: true }));

// HTTP Request Logger (Only in development)
if (!Config.IsProduction) {
  app.use(morgan("dev"));
}

// Rate Limiter (Protects against brute force / DoS)
if (Config.IsProduction) {
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      limit: 100, // 100 requests per window
      standardHeaders: "draft-8",
      legacyHeaders: false
    })
  )
}

app.use(express.json());
app.use(cookieParser(Config.CookieSecret));

app.use("/api", Router)

app.get("/", (_req, res) => {
  res.status(200).json({
    status: "healthy",
    message: "BlogApp REST API is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: {
        POST: ["api/auth/register", "api/auth/verify-otp", "api/auth/login", "api/auth/logout", "api/auth/logout-all"],
        GET: ["api/auth/me"]
      },

      blogs: {
        GET: ["api/blogs", "api/blogs/search?s=:query", "api/blogs/:blogId"],
        POST: ["api/blogs/create", "api/blogs/:blogId/likes", "api/blogs/:blogId/unlikes"],
        PATCH: ["api/blogs/:blogId"],
        DELETE: ["api/blogs/:blogId"]
      },

      comments: {
        GET: ["api/blogs/:blogId/comment"],
        POST: ["api/blogs/:blogId/comment"],
        PATCH: ["api/blogs/:blogId/comment/:commentId"],
        DELETE: ["api/blogs/:blogId/comment/:commentId"]
      },

      admin: {
        GET: ["api/admin/users"],
        PATCH: ["api/admin/users/:userId/role", "api/admin/users/:userId/ban", "api/admin/users/:userId/unban"]
      }
    }
  });
});

// 404 page not found
app.use((req, _res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
});

app.use(errorHandler);
export default app;

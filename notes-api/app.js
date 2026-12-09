import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";

import Config from "./config/env.js";
import Router from "./routes/index.js"
import errorHandler from "./middleware/errorMiddleware.js"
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
app.use(cookieParser(Config.JWTSecret));

app.use("/api", Router)

app.get("/", (_req, res) => {
  res.status(200).json({
    status: "healthy",
    message: "REST API is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    endpoints: {
      health: {
        GET: ["api/health/"]
      },
      Notes: {
        GET: ["api/notes/", "api/notes/:id"],
        POST: ["api/notes/create"],
        PUT: ["api/notes/:id"],
        PATCH: ["api/notes/:id/pin"],
        DELETE: ["api/notes/:id"]
      },
      Auth: {
        GET: ["api/auth/auth/me"],
        POST: ["api/auth/register", "api/auth/login"]
      }
    }
  });
});

// 404 page not found
app.use((req, _res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
});

app.use(errorHandler);
export default app



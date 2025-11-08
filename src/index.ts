// src/index.ts
import express, { Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import http from "http";
import "dotenv/config";
import passport, { initialize } from "passport";
import { Env } from "./config/env.config";
import { asyncHandler } from "./middlewares/asyncHandler.middleware";
import { HTTPSTATUS } from "./config/http.config";
import { errorHandler } from "./middlewares/errorHandler.middleware";
import connectDatabase from "./config/database.config";
import "./config/passport.config";
import routes from "./routes";
import { initializeSocket } from "./lib/scoket";


const app = express();

const server = http.createServer(app);

initializeSocket(server)

// ---------- Middlewares ----------
app.use(express.json({limit:"10mb"}));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: Env.FRONTEND_ORIGIN,
    credentials: true,
  })
);

app.use(passport.initialize());

// Health check route
app.get(
  "/health",
  asyncHandler(async (req: Request, res: Response) => {
    res.status(HTTPSTATUS.OK).json({
      message: "Server is healthy",
      status: "ok",
    });
  })
);

// API routes
app.use("/api", routes);

// Error handler middleware (must be last)
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await connectDatabase();
    
    // ✅ Explicitly bind to 0.0.0.0 (all network interfaces)
    server.listen(Number(Env.PORT), "0.0.0.0", () => {
      console.log("=".repeat(50));
      console.log(`✅ Database connected successfully`);
      console.log(`✅ Server running on http://localhost:${Env.PORT}`);
      console.log(`✅ Environment: ${Env.NODE_ENV}`);
      console.log(`✅ Health check: http://localhost:${Env.PORT}/health`);
      console.log("=".repeat(50));
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

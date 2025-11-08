// middlewares/error-handler.ts
import { ErrorRequestHandler } from "express";
import { HTTPSTATUS } from "../config/http.config";
import { AppError, ErrorCodes } from "../utils/app-error";

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  console.error(`❌ Error occurred at ${req.method} ${req.path}:`, error);

  // Handle known AppError instances
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      errorCode: error.errorCode,
    });
  }

  // Handle unknown or unexpected errors
  const statusCode =
    (error as any)?.statusCode || HTTPSTATUS.INTERNAL_SERVER_ERROR;

  return res.status(statusCode).json({
    success: false,
    message: error?.message || "Internal Server Error",
    errorCode: ErrorCodes.ERR_INTERNAL,
    stack:
      process.env.NODE_ENV === "development" ? error?.stack : undefined, // hide in production
  });
};

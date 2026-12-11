import type { NextFunction, Request, Response } from "express";
import { AppException } from "../exceptions/app.exception";
import type { ErrorResponse } from "../types/pricing";

/**
 * Centralized HTTP error handling, conceptually similar to
 * Spring Boot's @ControllerAdvice.
 *
 * Must be registered last and keep the 4-argument signature so
 * Express recognizes it as an error-handling middleware.
 */
export function errorMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isAppException = error instanceof AppException;

  if (!isAppException) {
    // Log unexpected errors server-side only; never expose them to clients.
    console.error(error);
  }

  const status = isAppException ? error.statusCode : 500;

  const body: ErrorResponse = {
    status,
    error: isAppException ? error.errorCode : "INTERNAL_SERVER_ERROR",
    message: isAppException ? error.message : "An unexpected error occurred",
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  };

  res.status(status).json(body);
}

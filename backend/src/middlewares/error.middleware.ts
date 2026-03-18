import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors/AppError";

export const globalErrorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
) => {

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      data: null,
      error: err.message || null,
    });
  }

  console.error("Unhandled Error: ", err);
  return res.status(500).json({
    success: false,
    message: "Internal server error",
    data: null,
    error: err instanceof Error ? err.message : null,
  });
};

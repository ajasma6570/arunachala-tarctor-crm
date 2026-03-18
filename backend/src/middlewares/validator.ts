import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { ErrorMessages } from "../utils/messages/errorMessages";

export const validateRequest = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {

    const result = await schema.safeParseAsync(req.body);

    if (!result.success) {
      return res.status(400).json({
        status: "error",
        message: ErrorMessages.VALIDATION_FAILED,
        errors: result.error.issues.map((err) => ({
          path: err.path.join("."),
          message: err.message,
        })),
      });
    }

    req.body = result.data;
    next();
  };
};

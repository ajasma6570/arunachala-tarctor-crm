import { Request, Response, NextFunction } from "express";
import { Role } from "../utils/types/domainTypes";
import jwt from "jsonwebtoken";
import { ErrorMessages } from "../utils/messages/errorMessages";

export const authenticate = (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: ErrorMessages.No_TOKEN,
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            throw new Error(ErrorMessages.NO_JWT_SECRET);
        }

        const decoded = jwt.verify(token, jwtSecret) as { userId: string, role: Role };
        req.user = decoded;

        next();
    } catch {
        return res.status(401).json({

            success: false,
            message: ErrorMessages.INVALID_TOKEN,
        });
    }
};

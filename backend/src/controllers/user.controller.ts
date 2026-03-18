import { NextFunction, Request, Response } from "express";
import { UserRepository } from "../repositories/user.repositories";
import { AuthService } from "../services/auth.service";
import { IAuthService } from "../services/interfaces/Iauth.service";
import { HttpStatusCode } from "../utils/types/HttpStatusCodes";

const userRepo = new UserRepository();
const authService: IAuthService = new AuthService(userRepo);

export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await authService.createUser(req.body);
    return res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = req.params;
    const result = await authService.updateUser(userId as string, req.body);
    return res.status(HttpStatusCode.OK).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await authService.getAllUsers();
    return res.status(HttpStatusCode.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = req.params;
    const result = await authService.getUserById(userId as string);
    return res.status(HttpStatusCode.OK).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = req.params;
    const result = await authService.deleteUser(userId as string);
    return res.status(HttpStatusCode.OK).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

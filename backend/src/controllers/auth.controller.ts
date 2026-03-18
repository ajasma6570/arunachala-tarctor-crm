import { NextFunction, Request, Response } from "express";
import { UserRepository } from "../repositories/user.repositories";
import { AuthService } from "../services/auth.service";
import { IAuthService } from "../services/interfaces/Iauth.service";
import { SuccessMessages } from "../utils/messages/SuccessMessages";
import { HttpStatusCode } from "../utils/types/HttpStatusCodes";

const userRepo = new UserRepository();
const authService: IAuthService = new AuthService(userRepo);

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await authService.signup(req.body);
    return res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { accessToken, refreshToken, user } = await authService.login(
      req.body,
    );
  
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json({
      success: true,
      message: SuccessMessages.AUTH_SUCCESS,
      data: { accessToken, refreshToken, user },
    });
  } catch (error) {
    next(error);
  }
};

export const getRefresh = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const cookies: Record<string, string | undefined> = { ...req.cookies };
    if (!cookies.refreshToken && !cookies.refreshtoken && req.body?.refreshToken) {
      cookies.refreshToken = req.body.refreshToken;
    }
    const result = await authService.refreshToken(cookies);
    return res
      .status(HttpStatusCode.OK)
      .json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    res.clearCookie("refreshToken", {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
    });

    return res
      .status(HttpStatusCode.OK)
      .json({ success: true, message: SuccessMessages.LOGOUT });
  } catch (error) {
    next(error);
  }
};
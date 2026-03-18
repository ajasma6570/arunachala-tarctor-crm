import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { IUserRepository } from "../repositories/interfaces/Iuser.repository";
import { UserBody, UserLoginDTO } from "../utils/validators/zod.schema";
import { Role } from "../utils/types/domainTypes";
import { IAuthService } from "./interfaces/Iauth.service";
import {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} from "../utils/errors";
import { ErrorMessages } from "../utils/messages/errorMessages";
import { SuccessMessages } from "../utils/messages/SuccessMessages";

export class AuthService implements IAuthService {
  constructor(private userRepo: IUserRepository) { }

  async signup(data: UserBody) {
    const existing = await this.userRepo.findByEmailOrUsername(
      data.email,
      data.username,
    );

    if (existing) {
      throw new ConflictError(ErrorMessages.USER_EXISTS);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    await this.userRepo.registerUser({
      ...data,
      password: hashedPassword,
      role: data.role ?? Role.STAFF,
      isActive: data.isActive ?? true,
    });

    return { message: SuccessMessages.REGISTRATION_SUCCESS };
  }

  async createUser(data: UserBody): Promise<{ message: string }> {
    const existing = await this.userRepo.findByEmailOrUsername(
      data.email,
      data.username,
    );

    if (existing) {
      throw new ConflictError(ErrorMessages.USER_EXISTS);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    await this.userRepo.registerUser({
      ...data,
      password: hashedPassword,
      role: data.role ?? Role.STAFF,
      isActive: data.isActive ?? true,
    });

    return { message: SuccessMessages.REGISTRATION_SUCCESS };
  }

  async login(data: UserLoginDTO) {
    const user = await this.userRepo.findUserByUserName(data.username);
    if (!user) {
      throw new NotFoundError(ErrorMessages.USER_NOT_FOUND);
    }

    const isPasswordCorrect = await bcrypt.compare(
      data.password,
      user.password,
    );
    if (!isPasswordCorrect) {
      throw new UnauthorizedError(ErrorMessages.INCORRECT_PASS);
    }

    const jwtSecret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRES_IN || "1h";
    const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
    const jwtRefreshExpiry = process.env.JWT_REFRESH_EXPIRES;

    if (!jwtSecret || !jwtRefreshSecret) {
      throw new Error(ErrorMessages.NO_JWT_SECRET);
    }

    const accessToken = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        username: user.username,
        phone: user.phone,
      },
      jwtSecret,
      {
        expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
      },
    );
    const refreshToken = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        username: user.username,
        phone: user.phone,
      },
      jwtRefreshSecret as string,
      {
        expiresIn: jwtRefreshExpiry as jwt.SignOptions["expiresIn"],
      },
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        username: user.username,
        phone: user.phone,
      },
    };
  }

  async refreshToken(
    cookies: Record<string, string | undefined>,
  ): Promise<string> {
    const token = cookies.refreshtoken || cookies.refreshToken;
    if (!token) {
      throw new UnauthorizedError(ErrorMessages.NO_REFRESH_TOKEN);
    }

    const jwtSecret = process.env.JWT_SECRET;
    const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;

    if (!jwtSecret || !jwtRefreshSecret) {
      throw new Error(ErrorMessages.NO_JWT_SECRET);
    }

    try {
      const decoded = jwt.verify(token, jwtRefreshSecret) as jwt.JwtPayload;
      const newAccessToken = jwt.sign(
        {
          id: decoded.id,
          email: decoded.email,
          role: decoded.role,
          username: decoded.username,
          phone: decoded.phone,
        },
        jwtSecret,
        {
          expiresIn: (process.env.JWT_EXPIRES_IN ||
            "1h") as jwt.SignOptions["expiresIn"],
        },
      );
      return newAccessToken;
    } catch {
      throw new UnauthorizedError(ErrorMessages.INVALID_TOKEN);
    }
  }

  async updateUser(userId: string, data: Partial<UserBody>) {
    const user = await this.userRepo.findUserById(userId);
    if (!user) {
      throw new NotFoundError(ErrorMessages.USER_NOT_FOUND);
    }

    const updateData: Partial<UserBody> = { ...data };

    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    await this.userRepo.updateUser(userId, updateData as Partial<UserBody>);

    return { message: SuccessMessages.USER_UPDATED };
  }

  async getAllUsers() {
    const users = await this.userRepo.getAllUsers();

    return users.map((user) => ({
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      phone: user.phone,
      role: user.role,
      password: user.password,
      isActive: user.isActive,
    }));
  }

  async getUserById(userId: string) {
    const user = await this.userRepo.findUserById(userId);
    if (!user) {
      throw new NotFoundError(ErrorMessages.USER_NOT_FOUND);
    }
    return {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      phone: user.phone,
      role: user.role,
      password: user.password,
      isActive: user.isActive,
    };
  }

  async deleteUser(userId: string) {
    const user = await this.userRepo.findUserById(userId);
    if (!user) {
      throw new NotFoundError(ErrorMessages.USER_NOT_FOUND);
    }
    await this.userRepo.deleteUser(userId);
    return {
      message: SuccessMessages.USER_DELETED || "User deleted successfully",
    };
  }
}

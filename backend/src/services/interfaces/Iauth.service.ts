import { UserBody, UserLoginDTO } from "../../utils/validators/zod.schema";

export interface IAuthService {
  signup(data: UserBody): Promise<{ message: string }>;
  createUser(data: UserBody): Promise<{ message: string }>;
  login(
    data: UserLoginDTO,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    user: { id: string; email: string; role: string };
  }>;
  refreshToken(cookies: Record<string, string | undefined>): Promise<string>;
  updateUser(
    userId: string,
    data: Partial<UserBody>,
  ): Promise<{ message: string }>;
  getAllUsers(): Promise<Partial<UserBody>[]>;
  getUserById(userId: string): Promise<Partial<UserBody>>;
  deleteUser(userId: string): Promise<{ message: string }>;
}

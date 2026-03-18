import { User } from "../../utils/types/domainTypes";

export interface IUserRepository {
  registerUser(
    data: Omit<User, "id" | "createdAt" | "updatedAt">,
  ): Promise<User>;
  findUserById(id: string): Promise<User | null>;
  findUserByEmail(email: string): Promise<User | null>;
  updateUser(id: string, data: Partial<User>): Promise<User>;
  getAllUsers(): Promise<User[]>;
  deleteUser(id: string): Promise<void>;
  findUserByUserName(username: string): Promise<User | null>;
  findByEmailOrUsername(email: string, username: string): Promise<User | null>;
}

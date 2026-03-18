import prisma from "../config/prisma";
import { User, Role } from "../utils/types/domainTypes";
import { IUserRepository } from "./interfaces/Iuser.repository";

export class UserRepository implements IUserRepository {
  private mapToUser(user: {
    id: string;
    name: string;
    username: string;
    email: string;
    phone: string;
    password: string;
    role: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): User {
    return {
      ...user,
      role: user.role as Role,
    };
  }

  async registerUser(
    data: Omit<User, "id" | "createdAt" | "updatedAt">,
  ): Promise<User> {
    const result = await prisma.user.create({
      data: {
        ...data,
        isActive: data.isActive ?? true,
      },
    });
    return this.mapToUser(result);
  }

  async findUserById(id: string): Promise<User | null> {
    const result = await prisma.user.findUnique({
      where: { id, isDeleted: false },
    });
    return result ? this.mapToUser(result) : null;
  }

  async findUserByEmail(email: string): Promise<User | null> {
    const result = await prisma.user.findUnique({
      where: { email, isDeleted: false },
    });
    return result ? this.mapToUser(result) : null;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    const result = await prisma.user.update({
      where: { id },
      data,
    });
    return this.mapToUser(result);
  }

  async getAllUsers(): Promise<User[]> {
    const result = await prisma.user.findMany({
      where: { isDeleted: false, role: { not: "ADMIN" } },
    });
    return result.map((user) => this.mapToUser(user));
  }

  async deleteUser(id: string): Promise<void> {
    await prisma.user.update({ where: { id }, data: { isDeleted: true } });
  }

  async findUserByUserName(username: string): Promise<User | null> {
    const result = await prisma.user.findUnique({
      where: { username, isDeleted: false },
    });

    return result ? this.mapToUser(result) : null;
  }

  async findByEmailOrUsername(
    email: string,
    username: string,
  ): Promise<User | null> {
    const result = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    return result ? this.mapToUser(result) : null;
  }
}

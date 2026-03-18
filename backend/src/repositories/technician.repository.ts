import prisma from "../config/prisma";
import { Technician } from "../utils/types/domainTypes";
import { ITechnicianRepository } from "./interfaces/Itechnician.repository";

export class TechnicianRepository implements ITechnicianRepository {
  async create(
    data: Omit<Technician, "id" | "createdAt" | "updatedAt">,
  ): Promise<Technician> {
    return await prisma.technician.create({ data });
  }

  async findById(id: string): Promise<Technician | null> {
    return await prisma.technician.findUnique({
      where: { id, isDeleted: false },
    });
  }

  async findAll(): Promise<Technician[]> {
    return await prisma.technician.findMany({ where: { isDeleted: false } });
  }
  async updateById(id: string, data: Partial<Technician>): Promise<Technician> {
    return await prisma.technician.update({ where: { id }, data });
  }
  async delete(id: string): Promise<void> {
    await prisma.technician.update({
      where: { id },
      data: { isDeleted: true },
    });
  }
  async findByName(name: string): Promise<Technician | null> {
    return await prisma.technician.findUnique({
      where: { name, isDeleted: false },
    });
  }
  async findByPhone(phone: string): Promise<Technician | null> {
    return await prisma.technician.findUnique({
      where: { phone, isDeleted: false },
    });
  }
}

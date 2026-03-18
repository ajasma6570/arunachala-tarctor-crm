import { Technician } from "../../utils/types/domainTypes";

export interface ITechnicianRepository {
  create(
    data: Omit<Technician, "id" | "createdAt" | "updatedAt">,
  ): Promise<Technician>;
  findById(id: string): Promise<Technician | null>;
  findAll(): Promise<Technician[]>;
  updateById(id: string, data: Partial<Technician>): Promise<Technician>;
  delete(id: string): Promise<void>;
  findByName(name: string): Promise<Technician | null>;
  findByPhone(phone: string): Promise<Technician | null>;
}

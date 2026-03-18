import { Technician } from "../../utils/types/domainTypes";

export interface ITechnicianService {
  getAllTechnicians(): Promise<Technician[]>;
  createTechnician(
    data: Omit<Technician, "id" | "createdAt" | "updatedAt">,
  ): Promise<string>;
  updateTechnician(technicianId: string, data: Technician): Promise<string>;
  deleteTechnician(technicianId: string): Promise<string>;
  findTechnicianById(technicianId: string): Promise<Technician>;
}

import { ITechnicianRepository } from "../repositories/interfaces/Itechnician.repository";
import { ConflictError, NotFoundError } from "../utils/errors";
import { ErrorMessages } from "../utils/messages/errorMessages";
import { SuccessMessages } from "../utils/messages/SuccessMessages";
import { Technician } from "../utils/types/domainTypes";
import { ITechnicianService } from "./interfaces/Itechnician.service";

export class TechnicianService implements ITechnicianService {
  constructor(private _technicianRepo: ITechnicianRepository) {}

  async createTechnician(data: Technician): Promise<string> {
    const existingByName = await this._technicianRepo.findByName(data.name);
    if (existingByName) {
      throw new ConflictError(ErrorMessages.TECHNICIAN_NAME_EXISTS_);
    }

    const existingByPhone = await this._technicianRepo.findByPhone(data.phone);
    if (existingByPhone) {
      throw new ConflictError(ErrorMessages.TECHNICIAN_PHONE_EXIST);
    }

    await this._technicianRepo.create(data);

    return SuccessMessages.TECHNICIAN_CREATED;
  }

  async findTechnicianById(technicianId: string): Promise<Technician> {
    const technician = await this._technicianRepo.findById(technicianId);
    if (!technician) {
      throw new NotFoundError(ErrorMessages.TECHNICIAN_NOT_EXISTS);
    }
    return technician;
  }

  async updateTechnician(
    technicianId: string,
    data: Technician,
  ): Promise<string> {
    try {
      await this._technicianRepo.updateById(technicianId, data);
    } catch {
      throw new NotFoundError(ErrorMessages.TECHNICIAN_NOT_EXISTS);
    }

    return SuccessMessages.TECHNICIAN_UPDATED;
  }
  
  async getAllTechnicians(): Promise<Technician[]> {
    return await this._technicianRepo.findAll();
  }

  async deleteTechnician(technicianId: string): Promise<string> {
    try {
      await this._technicianRepo.delete(technicianId);
    } catch {
      throw new NotFoundError(ErrorMessages.TECHNICIAN_NOT_EXISTS);
    }
    return SuccessMessages.TECHNICIAN_DELETED;
  }
}

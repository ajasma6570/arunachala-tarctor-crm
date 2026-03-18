import { NextFunction, Request, Response } from "express";
import { TechnicianRepository } from "../repositories/technician.repository";
import { TechnicianService } from "../services/technician.service";
import { ITechnicianService } from "../services/interfaces/Itechnician.service";
import { HttpStatusCode } from "../utils/types/HttpStatusCodes";
import { Technician } from "../utils/types/domainTypes";

const technicianRepo = new TechnicianRepository();
const technicianService: ITechnicianService = new TechnicianService(
  technicianRepo,
);
export const getAllTechnicians = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await technicianService.getAllTechnicians();
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getTechnicianById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { technicianId } = req.params;
    const result = await technicianService.findTechnicianById(
      technicianId as string,
    );
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const createTechnician = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const body: Technician = req.body;
    const result = await technicianService.createTechnician(body);
    return res
      .status(HttpStatusCode.CREATED)
      .json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const updateTechnician = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { technicianId } = req.params;
    const body: Technician = req.body;
    const result = await technicianService.updateTechnician(
      technicianId as string,
      body,
    );
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const deleteTechnician = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { technicianId } = req.params;
    const result = await technicianService.deleteTechnician(
      technicianId as string,
    );
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

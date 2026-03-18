import { apiRequest } from "@/lib/axios/apiRequest";
import { Technician } from "@/types/technician";
import { Endpoints } from "../endpoints";

export const getAllTechnicians = () =>
    apiRequest<Technician[]>(Endpoints.TECHNICIAN.GET_ALL, "GET");

export const getTechnicianById = (technicianId: string) =>
    apiRequest<Technician>(Endpoints.TECHNICIAN.GET_BY_ID(technicianId), "GET");

export const createTechnician = (data: Partial<Technician>) =>
    apiRequest<Technician>(Endpoints.TECHNICIAN.CREATE, "POST", data);

export const updateTechnician = (technicianId: string, data: Partial<Technician>) =>
    apiRequest<Technician>(Endpoints.TECHNICIAN.UPDATE(technicianId), "PATCH", data);

export const deleteTechnician = (technicianId: string) =>
    apiRequest<null>(Endpoints.TECHNICIAN.DELETE(technicianId), "DELETE");
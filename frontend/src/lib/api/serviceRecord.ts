import { apiRequest } from "@/lib/axios/apiRequest";
import { Endpoints } from "../endpoints";
import { CreateServiceRecordDTO, ServiceRecord, UpdateServiceRecordDTO } from "@/types/serviceRecord";
import { PaginatedData } from "@/types/common";

export const createServiceRecord = (data: CreateServiceRecordDTO) =>
    apiRequest<string>(Endpoints.SERVICE_RECORD.CREATE, "POST", data);

export const getAllServiceRecords = (page: number, limit: number, search: string, startDate?: string, endDate?: string) =>
    apiRequest<PaginatedData<ServiceRecord>>(Endpoints.SERVICE_RECORD.GET_ALL(page, limit, search, startDate, endDate), "GET");

export const updateServiceRecord = (id: string, data: UpdateServiceRecordDTO) =>
    apiRequest<ServiceRecord>(Endpoints.SERVICE_RECORD.UPDATE(id), "PATCH", data);

export const deleteServiceRecord = (id: string) =>
    apiRequest<ServiceRecord>(Endpoints.SERVICE_RECORD.DELETE(id), "PATCH");

export const getServiceRecordsByVehicleId = (vehicleId: string) =>
    apiRequest<ServiceRecord[]>(Endpoints.SERVICE_RECORD.GET_BY_VEHICLE_ID(vehicleId), "GET");

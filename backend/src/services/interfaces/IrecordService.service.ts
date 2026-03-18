import {
  Pagination,
  ServiceInfo,
  serviceRecord,
} from "../../utils/types/domainTypes";
import { serviceRecordDTO } from "../../utils/validators/zod.schema";

export interface IServiceRecordService {
  createServiceRecord(data: serviceRecordDTO): Promise<string>;
  updateServiceRecord(
    recordId: string,
    data: serviceRecordDTO,
  ): Promise<string>;
  getAllRecords(
    page: number,
    limit: number,
    search: string,
    startDate?: string,
    endDate?: string,
  ): Promise<{ data: serviceRecord[]; pagination: Pagination }>;
  findRecordById(recordId: string): Promise<serviceRecord>;
  deleteRecord(recordId: string): Promise<string>;
  getServiceInfoByVehicleId(vehicleId: string): Promise<ServiceInfo | null>;
  getAllServicesByVehicleId(
    vehicleId: string,
    page: number,
    limit: number,
    startDate: string,
    endDate: string,
  ): Promise<serviceRecord[]>;
}

import {
  ServiceInfo,
  serviceRecord,
} from "../../utils/types/domainTypes";
import { serviceRecordDTO } from "../../utils/validators/zod.schema";

export interface IRecordServiceRepository {
  create(data: serviceRecordDTO): Promise<serviceRecord>;
  findById(id: string): Promise<serviceRecord | null>;
  findByIdAndUpdate(
    id: string,
    data: Partial<serviceRecordDTO>,
  ): Promise<serviceRecord | null>;
  findAllRecords(
    page: number,
    limit: number,
    search: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<{ data: serviceRecord[]; total: number }>;
  deleteRecord(id: string): Promise<serviceRecord>;
  findRecordInfoByVehicleId(vehicleId: string): Promise<ServiceInfo | null>;
  findLatestRecordByVehicleId(vehicleId: string): Promise<serviceRecord | null>;
  findAllRecordByVehiclId(
    vehicleId: string,
    page: number,
    limit: number,
    startDate?: Date,
    endDate?: Date,
  ): Promise<serviceRecord[]>;
}

import { BadRequestError, NotFoundError } from "../utils/errors";
import { ErrorMessages } from "../utils/messages/errorMessages";
import { SuccessMessages } from "../utils/messages/SuccessMessages";
import { serviceRecordDTO } from "../utils/validators/zod.schema";
import { IcustomerRepository } from "../repositories/interfaces/Icustomer.repository";
import { IRecordServiceRepository } from "../repositories/interfaces/IrecordService.repository";
import { IServiceRecordService } from "./interfaces/IrecordService.service";
import {
  Pagination,
  ServiceInfo,
  serviceRecord,
} from "../utils/types/domainTypes";

import prisma from "../config/prisma";

export class ServiceRecordService implements IServiceRecordService {
  constructor(
    private _recordServiceRepository: IRecordServiceRepository,
    private _customerRepository: IcustomerRepository,
  ) { }

  async createServiceRecord(data: serviceRecordDTO): Promise<string> {
    const vehicle = await this._customerRepository.findVehicleById(
      data.vehicleId,
    );
    if (!vehicle) {
      throw new BadRequestError(ErrorMessages.VEHICLE_NOT_FOUND);
    }

    const technician = await prisma.technician.findUnique({
      where: { id: data.technicianId },
    });
    if (!technician) {
      throw new BadRequestError(ErrorMessages.TECHNICIAN_NOT_EXISTS);
    }

    // Carry over missing dates from previous record
    if (!data.engineOilDueDate || !data.transmissionOilDueDate) {
      const latestRecord = await this._recordServiceRepository.findLatestRecordByVehicleId(data.vehicleId);

      if (latestRecord) {
        if (!data.engineOilDueDate && latestRecord.engineOilDueDate) {
          data.engineOilDueDate = latestRecord.engineOilDueDate;
        }
        if (!data.transmissionOilDueDate && latestRecord.transmissionOilDueDate) {
          data.transmissionOilDueDate = latestRecord.transmissionOilDueDate;
        }
      }
    }

    await this._recordServiceRepository.create(data);
    return SuccessMessages.SERVICE_RECORD_CREATED;
  }

  async updateServiceRecord(
    recordId: string,
    data: serviceRecordDTO,
  ): Promise<string> {
    const recordFound = await this._recordServiceRepository.findById(recordId);
    if (!recordFound) {
      throw new NotFoundError(ErrorMessages.RECORD_SERVICE_NOT_FOUND);
    }
    const updatedRecord = await this._recordServiceRepository.findByIdAndUpdate(
      recordFound.id,
      data,
    );

    if (!updatedRecord) {
      throw new BadRequestError(ErrorMessages.SERVICE_UPDATE_FAILED);
    }

    return SuccessMessages.SERVICE_RECORD_UPDATED;
  }

  async getAllRecords(
    page: number,
    limit: number,
    search: string,
    startDate?: string,
    endDate?: string,
  ): Promise<{ data: serviceRecord[]; pagination: Pagination }> {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;

    const { data, total } = await this._recordServiceRepository.findAllRecords(
      page,
      limit,
      search,
      start,
      end,
    );
    return {
      data,
      pagination: {
        limit,
        page,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findRecordById(recordId: string): Promise<serviceRecord> {
    const record = await this._recordServiceRepository.findById(recordId);
    if (!record) {
      throw new NotFoundError(ErrorMessages.RECORD_SERVICE_NOT_FOUND);
    }
    return record;
  }

  async deleteRecord(recordId: string): Promise<string> {
    const record = await this._recordServiceRepository.findById(recordId);
    if (!record) {
      throw new NotFoundError(ErrorMessages.RECORD_SERVICE_NOT_FOUND);
    }
    await this._recordServiceRepository.deleteRecord(recordId);
    return SuccessMessages.SERVICE_RECORD_DELETED;
  }

  async getServiceInfoByVehicleId(
    vehicleId: string,
  ): Promise<ServiceInfo | null> {
    const vehicle = await this._customerRepository.findVehicleById(vehicleId);
    if (!vehicle) {
      throw new BadRequestError(ErrorMessages.VEHICLE_NOT_FOUND);
    }
    const record =
      await this._recordServiceRepository.findRecordInfoByVehicleId(vehicleId);
    return record;
  }

  async getAllServicesByVehicleId(
    vehicleId: string,
    page: number,
    limit: number,
    startDate: string,
    endDate: string,
  ): Promise<serviceRecord[]> {
    const vehicle = await this._customerRepository.findVehicleById(vehicleId);
    if (!vehicle) {
      throw new NotFoundError(ErrorMessages.CUSTOMER_NOT_FOUND);
    }

    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;

    const services =
      await this._recordServiceRepository.findAllRecordByVehiclId(
        vehicle.id,
        page,
        limit,
        start,
        end,
      );

    return services;
  }

}

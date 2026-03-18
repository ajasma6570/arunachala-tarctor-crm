import { Prisma, ServiceType } from "../../generated/prisma";
import prisma from "../config/prisma";
import {
  ServiceInfo,
  serviceRecord,
  serviceType,
} from "../utils/types/domainTypes";
import { serviceRecordDTO } from "../utils/validators/zod.schema";
import { IRecordServiceRepository } from "./interfaces/IrecordService.repository";

export class RecordServiceRepository implements IRecordServiceRepository {
  private mapToDomain(result: any): serviceRecord | null {
    if (!result) return null;
    return {
      ...result,
      type: result.type as unknown as serviceType[],
      note: result.note || undefined,
      technician: result.technician || undefined,
      vehicle: result.vehicle
        ? {
          ...result.vehicle,
          customer: result.vehicle.customer || undefined,
        }
        : undefined,
    };
  }

  async create(data: serviceRecordDTO): Promise<serviceRecord> {
    const mappedBody: Prisma.ServiceCreateInput = {
      serviceDate: data.serviceDate,
      transmissionOilDueDate: data.transmissionOilDueDate || undefined,
      engineOilDueDate: data.engineOilDueDate || undefined,
      hmr: data.hmr,
      type: data.serviceType as ServiceType[],
      note: data.note,
      vehicle: { connect: { id: data.vehicleId } },
      technician: { connect: { id: data.technicianId } },
    };
    const result = await prisma.service.create({
      data: mappedBody,
    });
    return this.mapToDomain(result) as serviceRecord;
  }

  async findById(id: string): Promise<serviceRecord | null> {
    const record = await prisma.service.findUnique({
      where: { id },
      include: { technician: true, vehicle: { include: { customer: true } } },
    });
    return this.mapToDomain(record);
  }
  async findByIdAndUpdate(
    id: string,
    data: Partial<serviceRecordDTO>,
  ): Promise<serviceRecord | null> {
    const updateData: Prisma.ServiceUpdateInput = {
      serviceDate: data.serviceDate,
      transmissionOilDueDate: data.transmissionOilDueDate || undefined,
      engineOilDueDate: data.engineOilDueDate || undefined,
      hmr: data.hmr,
      type: data.serviceType as ServiceType[],
      note: data.note,
      ...(data.vehicleId && { vehicle: { connect: { id: data.vehicleId } } }),
      ...(data.technicianId && { technician: { connect: { id: data.technicianId } } }),
    };
    const updated = await prisma.service.update({
      where: { id },
      data: updateData,
    });
    return this.mapToDomain(updated);
  }

  async findAllRecords(
    page: number,
    limit: number,
    search: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<{ data: serviceRecord[]; total: number }> {
    const skip = (page - 1) * limit;

    const whereCondition: Prisma.ServiceWhereInput = {
      isDeleted: false,
      ...(search && {
        OR: [
          {
            vehicle: {
              OR: [
                { chassisNumber: { contains: search, mode: "insensitive" } },
                { engineNumber: { contains: search, mode: "insensitive" } },
                {
                  customer: {
                    name: { contains: search, mode: "insensitive" },
                  },
                },
              ],
            },
          },
        ],
      }),
      ...(startDate &&
        endDate && {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        }),
    };

    const [records, total] = await Promise.all([
      prisma.service.findMany({
        where: whereCondition,
        include: {
          technician: true,
          vehicle: {
            include: {
              customer: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.service.count({
        where: whereCondition,
      }),
    ]);
    return {
      data: records.map((record) => this.mapToDomain(record) as serviceRecord),
      total,
    };
  }

  async deleteRecord(id: string): Promise<serviceRecord> {
    const service = await prisma.service.update({
      where: { id },
      data: { isDeleted: true },
    });
    return this.mapToDomain(service) as serviceRecord;
  }

  async findRecordInfoByVehicleId(
    vehicleId: string,
  ): Promise<ServiceInfo | null> {
    const record = await prisma.service.findFirst({
      where: { vehicleId, isDeleted: false },
      select: { engineOilDueDate: true, transmissionOilDueDate: true },
      orderBy: { createdAt: "desc" },
    });
    return record as ServiceInfo | null;
  }

  async findLatestRecordByVehicleId(
    vehicleId: string,
  ): Promise<serviceRecord | null> {
    const record = await prisma.service.findFirst({
      where: { vehicleId, isDeleted: false },
      orderBy: { createdAt: "desc" },
      include: {
        technician: true,
        vehicle: { include: { customer: true } },
      },
    });
    return this.mapToDomain(record);
  }

  async findAllRecordByVehiclId(
    vehicleId: string,
    page: number,
    limit: number,
    start?: Date,
    end?: Date,
  ): Promise<serviceRecord[]> {
    const skip = (page - 1) * limit;
    const whereInput: Prisma.ServiceWhereInput = {
      isDeleted: false,
      vehicleId: vehicleId,
      ...(start &&
        end && {
        createdAt: {
          gte: start,
          lte: end,
        },
      }),
    };

    const records = await prisma.service.findMany({
      where: whereInput,
      include: {
        technician: true,
        vehicle: { include: { customer: true } },
      },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    return records.map((record) => this.mapToDomain(record) as serviceRecord);
  }

}

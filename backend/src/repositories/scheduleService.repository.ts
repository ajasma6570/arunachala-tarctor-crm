import { Prisma, ScheduleStatus, ServiceType } from "../../generated/prisma";
import prisma from "../config/prisma";
import {
  ScheduleServiceData,
  scheduleStatus,
  serviceType,
  Warranty as DomainWarranty,
} from "../utils/types/domainTypes";
import { createScheduleSchemaDTO } from "../utils/validators/zod.schema";
import { IScheduleServiceRepository } from "./interfaces/IScheduleService.respository";

export class ScheduleServiceRepository implements IScheduleServiceRepository {
  private readonly scheduleInclude = {
    vehicle: {
      select: {
        chassisNumber: true,
        engineNumber: true,
        model: true,
        warrantyStatus: true,
        customer: {
          select: {
            name: true,
          },
        },
      },
    },
    technician: {
      select: {
        name: true,
      },
    },
  };

  private mapToList(result: any): ScheduleServiceData {
    return {
      id: result.id,
      scheduleDate: result.scheduleDate,
      scheduleTime: result.scheduleTime,
      technicianId: result.technicianId,
      vehicleId: result.vehicleId,
      hmr: result.hmr,
      status: result.status as unknown as scheduleStatus,
      serviceType: result.serviceType as unknown as serviceType[],
      note: result.note || undefined,
      vehicle: {
        chassisNumber: result.vehicle.chassisNumber,
        engineNumber: result.vehicle.engineNumber,
        model: result.vehicle.model,
        name: result.vehicle.customer.name,
        warrentyStatus: result.vehicle.warrantyStatus as DomainWarranty,
      },
      technicianName: result.technician?.name || undefined,
    };
  }

  async create(data: createScheduleSchemaDTO): Promise<ScheduleServiceData> {
    const formatedData: Prisma.ScheduleCreateInput = {
      vehicle: {
        connect: { id: data.vehicleId },
      },
      technician: {
        connect: { id: data.technicianId },
      },
      hmr: data.hmr,
      scheduleDate: data.scheduleDate,
      scheduleTime: data.scheduleTime,
      status: data.status as ScheduleStatus,
      note: data.note,
      serviceType: data.serviceType as ServiceType[],
    };
    const result = await prisma.schedule.create({
      data: formatedData,
      include: this.scheduleInclude,
    });
    return this.mapToList(result);
  }

  async update(
    id: string,
    data: Partial<createScheduleSchemaDTO>,
  ): Promise<ScheduleServiceData> {
    const formattedData: Prisma.ScheduleUpdateInput = {
      ...(data.vehicleId && {
        vehicle: { connect: { id: data.vehicleId } },
      }),
      ...(data.technicianId && {
        technician: { connect: { id: data.technicianId } },
      }),
      hmr: data.hmr,
      scheduleDate: data.scheduleDate,
      scheduleTime: data.scheduleTime,
      status: data.status as ScheduleStatus,
      note: data.note,
      serviceType: data.serviceType as ServiceType[],
    };

    const result = await prisma.schedule.update({
      where: { id },
      data: formattedData,
      include: this.scheduleInclude,
    });
    return this.mapToList(result);
  }

  async findById(id: string): Promise<ScheduleServiceData | null> {
    const result = await prisma.schedule.findFirst({
      where: { id, isDeleted: false },
      include: this.scheduleInclude,
    });
    if (!result) return null;
    return this.mapToList(result);
  }

  async getAll(
    page: number,
    limit: number,
    search: string,
    date?: Date,
    type?: string,
  ): Promise<{ data: ScheduleServiceData[]; total: number }> {
    const skip = (page - 1) * limit;
    const whereClause: Prisma.ScheduleWhereInput = {
      isDeleted: false,
      ...(type && { status: type as unknown as ScheduleStatus }),
      ...(date && {
        scheduleDate: {
          gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
          lt: new Date(new Date(date).setHours(24, 0, 0, 0)),
        },
      }),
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
    };
    const [results, total] = await prisma.$transaction([
      prisma.schedule.findMany({
        where: whereClause,
        include: this.scheduleInclude,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.schedule.count({ where: whereClause }),
    ]);

    return {
      data: results.map((result) => this.mapToList(result)),
      total,
    };
  }

  async delete(id: string): Promise<ScheduleServiceData> {
    const result = await prisma.schedule.update({
      where: { id },
      data: { isDeleted: true },
      include: this.scheduleInclude,
    });
    return this.mapToList(result);
  }
}

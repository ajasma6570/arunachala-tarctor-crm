import { Prisma } from "../../generated/prisma";
import prisma from "../config/prisma";
import {
  CallRegisterEntry,
  CallRegisterFilter,
  CallRegisterStatus,
  Pagination,
} from "../utils/types/domainTypes";
import { ICallRegisterRepository } from "./interfaces/IcallRegister.repository";

export class CallRegisterRepository implements ICallRegisterRepository {
  private mapToDomain(result: any): CallRegisterEntry | null {
    if (!result) return null;
    return {
      ...result,
      followUpDate: result.followUpDate || undefined,
      vehicle: result.vehicle
        ? {
            ...result.vehicle,
            customer: result.vehicle.customer || undefined,
          }
        : undefined,
      service: result.service || undefined,
    };
  }

  async generate(): Promise<{ created: number; skipped: number }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sevenDaysLater = new Date(today);
    sevenDaysLater.setDate(today.getDate() + 7);

    const latestServices = await prisma.service.findMany({
      where: {
        isDeleted: false,
        OR: [
          { engineOilDueDate: { lte: sevenDaysLater } },
          { transmissionOilDueDate: { lte: sevenDaysLater } },
        ],
      },
      orderBy: { createdAt: "desc" },
      distinct: ["vehicleId"],
    });

    let created = 0;
    let skipped = 0;

    for (const service of latestServices) {
      const existing = await prisma.callRegister.findUnique({
        where: { serviceId: service.id },
      });

      if (existing) {
        skipped++;
      } else {
        await prisma.callRegister.create({
          data: {
            serviceId: service.id,
            vehicleId: service.vehicleId,
            engineOilDueDate: service.engineOilDueDate,
            transmissionOilDueDate: service.transmissionOilDueDate,
            status: CallRegisterStatus.PENDING,
          },
        });
        created++;
      }
    }

    return { created, skipped };
  }

  async findAll(
    filter: CallRegisterFilter | undefined,
    status: CallRegisterStatus | undefined,
    page: number,
    limit: number,
    search: string,
    startDate?: string,
    endDate?: string,
  ): Promise<{ data: CallRegisterEntry[]; pagination: Pagination }> {
    const skip = (page - 1) * limit;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const whereCondition: Prisma.CallRegisterWhereInput = {
      isDeleted: false,
    };

    if (status === CallRegisterStatus.ALL) {
      whereCondition.OR = [
        { status: { in: [CallRegisterStatus.PENDING, CallRegisterStatus.NOT_RESPOND] } },
        { status: CallRegisterStatus.CALLED, calledAt: { gte: today } },
      ];
    } else if (status) {
      whereCondition.status = status as any; // Prisma enum doesn't map ALL, so cast safely
    } else {
      whereCondition.status = { 
        in: [CallRegisterStatus.PENDING, CallRegisterStatus.NOT_RESPOND] 
      };
    }

    const andConditions: Prisma.CallRegisterWhereInput[] = [];

    if (filter === CallRegisterFilter.OVER_DUE) {
      andConditions.push({
        OR: [
          { engineOilDueDate: { lt: today } },
          { transmissionOilDueDate: { lt: today } },
        ],
      });
    } else if (filter === CallRegisterFilter.THREE_DAY) {
      const threeDaysLater = new Date(today);
      threeDaysLater.setDate(today.getDate() + 3);
      andConditions.push({
        AND: [
          {
            NOT: [
              { engineOilDueDate: { lt: today } },
              { transmissionOilDueDate: { lt: today } },
            ],
          },
          {
            OR: [
              { engineOilDueDate: { lte: threeDaysLater } },
              { transmissionOilDueDate: { lte: threeDaysLater } },
            ],
          },
        ],
      });
    } else if (filter === CallRegisterFilter.UPCOMING) {
        const sevenDaysLater = new Date(today);
        sevenDaysLater.setDate(today.getDate() + 7);
        andConditions.push({
          OR: [
            { engineOilDueDate: { lte: sevenDaysLater } },
            { transmissionOilDueDate: { lte: sevenDaysLater } },
          ],
        });
    }

    if (startDate || endDate) {
      const dateFilter: Prisma.DateTimeFilter = {};
      
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        dateFilter.gte = start;
      }
      
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        dateFilter.lte = end;
      }

      andConditions.push({
        OR: [
          { engineOilDueDate: dateFilter },
          { transmissionOilDueDate: dateFilter },
        ],
      });
    }

    if (search) {
      andConditions.push({
        vehicle: {
          OR: [
            { chassisNumber: { contains: search, mode: "insensitive" } },
            { engineNumber: { contains: search, mode: "insensitive" } },
            { customer: { name: { contains: search, mode: "insensitive" } } },
          ],
        },
      });
    }

    if (andConditions.length > 0) {
      // If we already had an OR block for the ALL status, we need to AND it properly
      if (whereCondition.OR) {
        whereCondition.AND = [...andConditions, { OR: whereCondition.OR }];
        delete whereCondition.OR;
      } else {
        whereCondition.AND = andConditions;
      }
    }

    const [records, total] = await Promise.all([
      prisma.callRegister.findMany({
        where: whereCondition,
        include: {
          vehicle: {
            include: { customer: true },
          },
          service: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.callRegister.count({ where: whereCondition }),
    ]);

    return {
      data: records.map((r: any) => this.mapToDomain(r) as CallRegisterEntry),
      pagination: {
        limit,
        page,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateStatus(
    id: string,
    status: CallRegisterStatus,
    note?: string,
    followUpDate?: Date,
  ): Promise<CallRegisterEntry> {
    const updated = await prisma.callRegister.update({
      where: { id },
      data: {
        status: status as any, // Cast to any to satisfy Prisma enum which doesn't have ALL
        ...(note && { note }),
        ...(followUpDate && { followUpDate }),
        calledAt: new Date(),
      },
    });
    return this.mapToDomain(updated) as CallRegisterEntry;
  }

  async findById(id: string): Promise<CallRegisterEntry | null> {
    const record = await prisma.callRegister.findUnique({
      where: { id },
      include: {
        vehicle: { include: { customer: true } },
        service: true,
      },
    });
    return this.mapToDomain(record);
  }
}

import prisma from "../config/prisma";
import {
  ServiceType,
  ScheduleStatus,
  CallRegisterStatus,
} from "../../generated/prisma";
import {
  DashboardMetrics,
  IDashboardRepository,
  TechnicianStat,
  TrendDataPoint,
} from "./interfaces/Idashboard.repository";
import { DashboardFilter } from "../utils/types/domainTypes";

export class DashboardRepository implements IDashboardRepository {
  async getMetrics(
    startDate?: Date,
    endDate?: Date,
    filter?: DashboardFilter,
  ): Promise<DashboardMetrics> {
    const dateFilter =
      startDate || endDate
        ? {
            gte: startDate,
            lte: endDate,
          }
        : undefined;

    const [
      totalCustomers,
      callsDone,
      pendingCalls,
      servicesBooked,
      pendingServices,
      servicesCompleted,
      engineOilPending,
      transmissionOilPending,
      engineOilCompleted,
      transmissionOilCompleted,
      technicians,
      allCalls,
      allServices,
    ] = await Promise.all([
      prisma.customer.count({
        where: {
          isDeleted: false,
        },
      }),

      prisma.callRegister.count({
        where: {
          status: CallRegisterStatus.CALLED,
          isDeleted: false,
          ...(dateFilter && { calledAt: dateFilter }),
        },
      }),

      prisma.callRegister.count({
        where: {
          status: CallRegisterStatus.PENDING,
          isDeleted: false,
          ...(dateFilter && { createdAt: dateFilter }),
        },
      }),

      prisma.schedule.count({
        where: {
          status: ScheduleStatus.BOOKED,
          isDeleted: false,
          ...(dateFilter && { scheduleDate: dateFilter }),
        },
      }),

      prisma.schedule.count({
        where: {
          status: ScheduleStatus.PENDING,
          isDeleted: false,
          ...(dateFilter && { scheduleDate: dateFilter }),
        },
      }),

      prisma.service.count({
        where: {
          isDeleted: false,
          ...(dateFilter && { serviceDate: dateFilter }),
        },
      }),

      prisma.schedule.count({
        where: {
          status: { in: [ScheduleStatus.BOOKED, ScheduleStatus.PENDING] },
          serviceType: { has: ServiceType.ENGINE_OIL },
          isDeleted: false,
          ...(dateFilter && { scheduleDate: dateFilter }),
        },
      }),

      prisma.schedule.count({
        where: {
          status: { in: [ScheduleStatus.BOOKED, ScheduleStatus.PENDING] },
          serviceType: { has: ServiceType.TRANSMISSION_OIL },
          isDeleted: false,
          ...(dateFilter && { scheduleDate: dateFilter }),
        },
      }),

      prisma.service.count({
        where: {
          type: { has: ServiceType.ENGINE_OIL },
          isDeleted: false,
          ...(dateFilter && { serviceDate: dateFilter }),
        },
      }),

      prisma.service.count({
        where: {
          type: { has: ServiceType.TRANSMISSION_OIL },
          isDeleted: false,
          ...(dateFilter && { serviceDate: dateFilter }),
        },
      }),

      prisma.technician.findMany({
        where: { isDeleted: false },
        include: {
          schedules: {
            where: {
              status: { in: [ScheduleStatus.BOOKED, ScheduleStatus.PENDING] },
              isDeleted: false,
              ...(dateFilter && { scheduleDate: dateFilter }),
            },
          },
          services: {
            where: {
              isDeleted: false,
              ...(dateFilter && { serviceDate: dateFilter }),
            },
          },
        },
      }),

      // Fetch calls and services for trend data
      prisma.callRegister.findMany({
        where: {
          status: CallRegisterStatus.CALLED,
          isDeleted: false,
          ...(dateFilter && { calledAt: dateFilter }),
        },
        select: { calledAt: true },
      }),

      prisma.service.findMany({
        where: {
          isDeleted: false,
          ...(dateFilter && { serviceDate: dateFilter }),
        },
        select: { serviceDate: true },
      }),
    ]);

    // Calculate Technician Stats
    const technicianStats: TechnicianStat[] = technicians.map((tech) => {
      const scheduledServices = tech.schedules.length;
      const engineOilPending = tech.schedules.filter((s) =>
        s.serviceType.includes(ServiceType.ENGINE_OIL),
      ).length;
      const transmissionOilPending = tech.schedules.filter((s) =>
        s.serviceType.includes(ServiceType.TRANSMISSION_OIL),
      ).length;

      const completedServices = tech.services.length;
      const completedEngineOil = tech.services.filter((s) =>
        s.type.includes(ServiceType.ENGINE_OIL),
      ).length;
      const completedTransmissionOil = tech.services.filter((s) =>
        s.type.includes(ServiceType.TRANSMISSION_OIL),
      ).length;

      return {
        technicianId: tech.id,
        technicianName: tech.name,
        scheduledServices,
        engineOilPending,
        transmissionOilPending,
        completedEngineOil,
        completedTransmissionOil,
        completedServices,
      };
    }).filter((tech) => tech.scheduledServices > 0 || tech.completedServices > 0);

    // Calculate Trend Data based on Filter
    const trendDataMap = new Map<
      string,
      { calls: number; servicesCompleted: number }
    >();

    const getFormatKey = (date: Date | null | undefined): string => {
      if (!date) return "Unknown";
      const d = new Date(date);
      if (filter === DashboardFilter.TODAY) {
        return d.toLocaleTimeString("en-US", { hour: "numeric", hour12: true });
      } else if (filter === DashboardFilter.WEEKLY) {
        // e.g., "Mon", "Tue"
        return d.toLocaleDateString("en-US", { weekday: "short" });
      } else if (filter === DashboardFilter.MONTHLY) {
        // Group by week of the month (e.g., "Week 1", "Week 2")
        const week = Math.ceil(d.getDate() / 7);
        return `Week ${Math.min(week, 4)}`; // Group days > 28 into Week 4
      } else if (filter === DashboardFilter.YEARLY) {
        // e.g., "Jan", "Feb"
        return d.toLocaleDateString("en-US", { month: "short" });
      } else {
        // CUSTOM: return YYYY-MM-DD
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      }
    };

    allCalls.forEach((call) => {
      const key = getFormatKey(call.calledAt);
      if (!trendDataMap.has(key)) {
        trendDataMap.set(key, { calls: 0, servicesCompleted: 0 });
      }
      trendDataMap.get(key)!.calls += 1;
    });

    allServices.forEach((service) => {
      const key = getFormatKey(service.serviceDate);
      if (!trendDataMap.has(key)) {
        trendDataMap.set(key, { calls: 0, servicesCompleted: 0 });
      }
      trendDataMap.get(key)!.servicesCompleted += 1;
    });

    // Sort or initialize keys based on interval
    let order: string[] = [];
    if (filter === DashboardFilter.TODAY) {
      for (let i = 0; i < 24; i++) {
        const d = new Date();
        d.setHours(i, 0, 0, 0);
        order.push(d.toLocaleTimeString("en-US", { hour: "numeric", hour12: true }));
      }
    } else if (filter === DashboardFilter.WEEKLY) {
      order = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    } else if (filter === DashboardFilter.MONTHLY) {
      order = ["Week 1", "Week 2", "Week 3", "Week 4"];
    } else if (filter === DashboardFilter.YEARLY) {
      order = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
    } else {
      // CUSTOM: Generate range of dates
      if (startDate && endDate) {
        const current = new Date(startDate);
        current.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        while (current <= end) {
          const year = current.getFullYear();
          const month = String(current.getMonth() + 1).padStart(2, "0");
          const day = String(current.getDate()).padStart(2, "0");
          order.push(`${year}-${month}-${day}`);
          current.setDate(current.getDate() + 1);
        }
      } else {
        order = Array.from(trendDataMap.keys()).sort();
      }
    }

    const trendData: TrendDataPoint[] = order.map((label) => ({
      label,
      calls: trendDataMap.get(label)?.calls || 0,
      servicesCompleted: trendDataMap.get(label)?.servicesCompleted || 0,
    }));

    return {
      totalCustomers,
      callsDone,
      pendingCalls,
      servicesBooked,
      pendingServices,
      servicesCompleted,
      engineOilPending,
      transmissionOilPending,
      engineOilCompleted,
      transmissionOilCompleted,
      technicianStats,
      trendData,
    };
  }
}

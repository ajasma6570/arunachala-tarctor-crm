import { NextFunction, Request, Response } from "express";
import { HttpStatusCode } from "../utils/types/HttpStatusCodes";
import { IDashboardService } from "../services/interfaces/Idashboard.service";
import { DashboardRepository } from "../repositories/dashboard.repository";
import { DashboardService } from "../services/dashboard.service";
import { getDateRangeByFilter } from "../utils/dateUtils";
import { DashboardFilter } from "../utils/types/domainTypes";

const dashboardRepository = new DashboardRepository();
const dashboardService: IDashboardService = new DashboardService(
  dashboardRepository,
);

export const getDashboardSummary = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const filter = req.query.filter as DashboardFilter;
    const customStartDate = req.query.startDate as string;
    const customEndDate = req.query.endDate as string;

    const { startDate, endDate } = getDateRangeByFilter(
      filter,
      customStartDate,
      customEndDate,
    );

    const result = await dashboardService.getSummary(startDate, endDate, filter);
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

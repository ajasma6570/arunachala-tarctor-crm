import { NextFunction, Request, Response } from "express";
import { createScheduleSchemaDTO } from "../utils/validators/zod.schema";
import { ScheduleService } from "../services/scheduleService.service";
import { IScheduleService } from "../services/interfaces/IscheduleService.service";
import { ScheduleServiceRepository } from "../repositories/scheduleService.repository";
import { CustomerRepository } from "../repositories/customer.repository";
import { HttpStatusCode } from "../utils/types/HttpStatusCodes";
import { scheduleStatus } from "../utils/types/domainTypes";

const scheduleServiceRepository = new ScheduleServiceRepository();
const customerServiceRepository = new CustomerRepository();
const serviceScheduleService: IScheduleService = new ScheduleService(
  scheduleServiceRepository,
  customerServiceRepository,
);
export const createServiceSchedule = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = req.body as createScheduleSchemaDTO;
    const result = await serviceScheduleService.createSchedule(data);
    return res
      .status(HttpStatusCode.CREATED)
      .json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const updateServiceSchedule = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.scheduleId as string;
    const data = req.body as Partial<createScheduleSchemaDTO>;
    const result = await serviceScheduleService.updateSchedule(id, data);
    return res
      .status(HttpStatusCode.OK)
      .json({ success: true, message: result });
  } catch (error) {
    next(error);
  }
};

export const getServiceScheduleById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.scheduleId as string;
    const result = await serviceScheduleService.findSchedule(id);
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getAllServiceSchedules = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search = (req.query.search as string) || "";
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const date = req.query.date as string;
    const type = req.query.type as scheduleStatus;

    const result = await serviceScheduleService.findAllSchedules(
      page,
      limit,
      search,
      date,
      type,
    );
    return res.status(HttpStatusCode.OK).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const deleteServiceSchedule = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.scheduleId as string;
    const result = await serviceScheduleService.deleteSchedule(id);
    return res
      .status(HttpStatusCode.OK)
      .json({ success: true, message: result });
  } catch (error) {
    next(error);
  }
};

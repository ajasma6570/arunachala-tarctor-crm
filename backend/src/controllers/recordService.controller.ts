import { NextFunction, Request, Response } from "express";
import { ServiceRecordService } from "../services/recordService.service";
import { RecordServiceRepository } from "../repositories/recordService.repository";
import { CustomerRepository } from "../repositories/customer.repository";
import { HttpStatusCode } from "../utils/types/HttpStatusCodes";
import { serviceRecordDTO } from "../utils/validators/zod.schema";
import { IServiceRecordService } from "../services/interfaces/IrecordService.service";

const recordServiceRepository = new RecordServiceRepository();
const customerRepository = new CustomerRepository();
const serviceRecordService: IServiceRecordService = new ServiceRecordService(
  recordServiceRepository,
  customerRepository,
);

export const createServiceRecord = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const body = req.body;
    const result = await serviceRecordService.createServiceRecord(body);
    return res
      .status(HttpStatusCode.CREATED)
      .json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const updateServiceRecord = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const recordId = req.params.recordId as string;
    const body = req.body as serviceRecordDTO;
    const result = await serviceRecordService.updateServiceRecord(
      recordId,
      body,
    );
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getAllRecords = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search = req.query.search as string;
    const limit = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    const result = await serviceRecordService.getAllRecords(
      page,
      limit,
      search,
      startDate,
      endDate,
    );
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getRecordByRecordId = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const recordId = req.params.recordId as string;
    const result = await serviceRecordService.findRecordById(recordId);
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const deleteRecord = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const recordId = req.params.recordId as string;
    const result = await serviceRecordService.deleteRecord(recordId);
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getCustomerServiceRecords = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const vehicleId = req.params.vehicleId as string;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    const result = await serviceRecordService.getAllServicesByVehicleId(
      vehicleId,
      page,
      limit,
      startDate,
      endDate,
    );
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

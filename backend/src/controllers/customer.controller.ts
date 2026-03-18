import { NextFunction, Request, Response } from "express";
import { Customer, Vehicle } from "../utils/types/domainTypes";
import { CustomerRepository } from "../repositories/customer.repository";
import { RecordServiceRepository } from "../repositories/recordService.repository";
import { ICustomerService } from "../services/interfaces/icustomer.service";
import { CustomerService } from "../services/customer.service";
import { HttpStatusCode } from "../utils/types/HttpStatusCodes";

const customerRepo = new CustomerRepository();
const recordServiceRepo = new RecordServiceRepository();
const customerService: ICustomerService = new CustomerService(
  customerRepo,
  recordServiceRepo,
);

export const getDashboard = async (req: Request, res: Response) => {
  res.status(HttpStatusCode.OK).json({ message: "Welcome to User Dashboard" });
};

export const createCustomer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const body: Omit<Customer, "id" | "createdAt" | "updatedAt" | "vehicle"> & {
      vehicle: Omit<Vehicle, "id" | "createdAt" | "updatedAt" | "customerId">;
    } = req.body;

    const result = await customerService.createCustomer(body);
    return res.status(HttpStatusCode.CREATED).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllCustomer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = (req.query.search as string) || "";

    const result = await customerService.getAllCustomers(page, limit, search);
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getCustomer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { customerId } = req.params;
    const result = await customerService.findCustomerById(customerId as string);
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const updateCustomer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { customerId } = req.params;
    const data: Partial<Omit<Customer, "vehicle">> & {
      vehicle?: Partial<Omit<Vehicle, "customerId">>;
    } = req.body;
    const result = await customerService.updateCustomer(
      customerId as string,
      data,
    );
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const deleteCustomer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { customerId } = req.params;
    const result = await customerService.deleteCustomer(customerId as string);
    return res
      .status(HttpStatusCode.OK)
      .json({ success: true, message: result });
  } catch (error) {
    next(error);
  }
};

export const getCustomerByChassisNumber = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const chassisNumber = req.params.chassisNumber as string;
    const result = await customerService.findByChassisNumber(chassisNumber);
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

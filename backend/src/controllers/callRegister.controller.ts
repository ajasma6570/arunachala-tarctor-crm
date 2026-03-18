import { NextFunction, Request, Response } from "express";
import { HttpStatusCode } from "../utils/types/HttpStatusCodes";
import { ICallRegisterService } from "../services/interfaces/IcallRegister.service";
import { CallRegisterService } from "../services/callRegister.service";
import { CallRegisterRepository } from "../repositories/callRegister.repository";
import {
  CallRegisterFilter,
  CallRegisterStatus,
} from "../utils/types/domainTypes";
import ExcelJs from "exceljs";

const callRegisterRepository = new CallRegisterRepository();
const callRegisterService: ICallRegisterService = new CallRegisterService(
  callRegisterRepository,
);

export const generateCallRegister = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await callRegisterService.generateCallRegister();
    return res
      .status(HttpStatusCode.CREATED)
      .json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getCallRegisterList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const filter = req.query.filter as CallRegisterFilter | undefined;
    const status = req.query.status as CallRegisterStatus | undefined;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search as string;
    const startDate = req.query.startDate as string | undefined;
    const endDate = req.query.endDate as string | undefined;

    const result = await callRegisterService.getCallRegisterList(
      filter,
      status,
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

export const updateCallRegisterStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = req.params.id as string;
    const { status, note, followUpDate } = req.body;
    const result = await callRegisterService.updateStatus(
      id,
      status,
      note,
      followUpDate,
    );
    return res.status(HttpStatusCode.OK).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const exportCallRegisterExcel = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const filter = req.query.filter as CallRegisterFilter | undefined;
    const status = req.query.status as CallRegisterStatus | undefined;
    const page = 1;
    const limit = 100000;
    const search = req.query.search as string;
    const startDate = req.query.startDate as string | undefined;
    const endDate = req.query.endDate as string | undefined;

    const result = await callRegisterService.getCallRegisterList(
      filter,
      status,
      page,
      limit,
      search,
      startDate,
      endDate,
    );

    const workbook = new ExcelJs.Workbook();
    const workSheet = workbook.addWorksheet("Call Register");

    workSheet.columns = [
      { header: "Customer Name", key: "customerName", width: 25 },
      { header: "Phone", key: "phone", width: 25 },
      { header: "Chassis Number", key: "chassis", width: 25 },
      { header: "Engine Due Date", key: "engineDue", width: 15 },
      { header: "Transmission Due Date", key: "transmissionDue", width: 20 },
      { header: "Status", key: "status", width: 15 },
      { header: "Note", key: "note", width: 50 },
    ];

    result.data.forEach((entry) => {
      workSheet.addRow({
        customerName: entry.vehicle?.customer?.name || "N/A",
        phone: entry.vehicle?.customer?.phone || "N/A",
        chassis: entry.vehicle?.chassisNumber || "N/A",
        engineDue: entry.engineOilDueDate
          ? new Date(entry.engineOilDueDate).toLocaleDateString()
          : "-",
        transmissionDue: entry.transmissionOilDueDate
          ? new Date(entry.transmissionOilDueDate).toLocaleDateString()
          : "-",
        status: entry.status,
        note: entry.note || "-",
      });
      workSheet.getRow(1).font = { bold: true };
    });
    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );

    res.setHeader(
      "Content-Disposition",
      "attachment;filename=call_Register.xlsx",
    );
    return res.send(buffer);
  } catch (error) {
    next(error);
  }
};

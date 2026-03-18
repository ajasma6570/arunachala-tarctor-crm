import { IcustomerRepository } from "../repositories/interfaces/Icustomer.repository";
import { IScheduleServiceRepository } from "../repositories/interfaces/IScheduleService.respository";
import { BadRequestError, NotFoundError } from "../utils/errors";
import { ErrorMessages } from "../utils/messages/errorMessages";
import { SuccessMessages } from "../utils/messages/SuccessMessages";
import {
  Pagination,
  ScheduleServiceData,
  scheduleStatus,
} from "../utils/types/domainTypes";
import { createScheduleSchemaDTO } from "../utils/validators/zod.schema";
import { IScheduleService } from "./interfaces/IscheduleService.service";

export class ScheduleService implements IScheduleService {
  constructor(
    private _scheduleServiceRepository: IScheduleServiceRepository,
    private _customerServiceRepository: IcustomerRepository,
  ) { }

  async createSchedule(data: createScheduleSchemaDTO): Promise<string> {
    const vehicle = await this._customerServiceRepository.findVehicleById(
      data.vehicleId,
    );
    if (!vehicle) {
      throw new BadRequestError(ErrorMessages.VEHICLE_NOT_FOUND);
    }
    const scheduled = await this._scheduleServiceRepository.create(data);
    if (!scheduled)
      throw new BadRequestError(ErrorMessages.SERVICE_SCHEDULE_FALIED);

    return SuccessMessages.SERVICE_SCHEDULE_SUCCESS;
  }

  async updateSchedule(
    scheduleId: string,
    data: Partial<createScheduleSchemaDTO>,
  ): Promise<string> {
    const schedule = await this._scheduleServiceRepository.findById(scheduleId);
    if (!schedule) {
      throw new NotFoundError(ErrorMessages.SERVICE_SCHEDULE_NOT_FOUND);
    }
    await this._scheduleServiceRepository.update(schedule.id, data);

    return SuccessMessages.SERVICE_SCHEDULE_UPDATE;
  }

  async findAllSchedules(
    page: number,
    limit: number,
    search: string,
    date?: string,
    type?: scheduleStatus,
  ): Promise<{ data: ScheduleServiceData[]; pagination: Pagination }> {
    let dateFilter: Date | undefined = undefined;
    if (date) {
      const parsedDate = new Date(date);
      if (!isNaN(parsedDate.getTime())) {
        dateFilter = parsedDate;
      }
    }
    const { data, total } = await this._scheduleServiceRepository.getAll(
      page,
      limit,
      search,
      dateFilter,
      type as string,
    );

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findSchedule(scheduleId: string): Promise<ScheduleServiceData> {
    const schedule = await this._scheduleServiceRepository.findById(scheduleId);
    if (!schedule)
      throw new NotFoundError(ErrorMessages.SERVICE_SCHEDULE_NOT_FOUND);
    return schedule;
  }

  async deleteSchedule(scheduleId: string): Promise<string> {
    const deleted = await this._scheduleServiceRepository.delete(scheduleId);
    if (!deleted) {
      throw new BadRequestError(ErrorMessages.SERVICE_SCHEDULE_DELETE_FAILED);
    }

    return SuccessMessages.SERVICE_DELETED;
  }

}

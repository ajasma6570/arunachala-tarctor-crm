import {
  Pagination,
  ScheduleServiceData,
  scheduleStatus,
} from "../../utils/types/domainTypes";
import { createScheduleSchemaDTO } from "../../utils/validators/zod.schema";

export interface IScheduleService {
  createSchedule(data: createScheduleSchemaDTO): Promise<string>;
  findSchedule(scheduleId: string): Promise<ScheduleServiceData>;
  updateSchedule(
    scheduleId: string,
    data: Partial<createScheduleSchemaDTO>,
  ): Promise<string>;
  findAllSchedules(
    page: number,
    limit: number,
    search: string,
    date?: string,
    type?: scheduleStatus,
  ): Promise<{ data: ScheduleServiceData[]; pagination: Pagination }>;
  deleteSchedule(scheduleId: string): Promise<string>;
}

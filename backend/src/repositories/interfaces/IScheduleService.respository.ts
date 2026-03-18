import { ScheduleServiceData } from "../../utils/types/domainTypes";
import { createScheduleSchemaDTO } from "../../utils/validators/zod.schema";

export interface IScheduleServiceRepository {
  create(data: createScheduleSchemaDTO): Promise<ScheduleServiceData>;
  update(
    id: string,
    data: Partial<createScheduleSchemaDTO>,
  ): Promise<ScheduleServiceData>;
  findById(id: string): Promise<ScheduleServiceData | null>;
  getAll(
    page: number,
    limit: number,
    search: string,
    date?: Date,
    type?: string,
  ): Promise<{ data: ScheduleServiceData[]; total: number }>;
  delete(id: string): Promise<ScheduleServiceData | null>;
}

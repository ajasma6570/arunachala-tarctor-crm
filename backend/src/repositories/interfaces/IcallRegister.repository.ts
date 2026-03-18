import { CallRegisterEntry, CallRegisterFilter, CallRegisterStatus, Pagination } from "../../utils/types/domainTypes";

export interface ICallRegisterRepository {
  generate(): Promise<{ created: number; skipped: number }>;
  findAll(
    filter: CallRegisterFilter | undefined,
    status: CallRegisterStatus | undefined,
    page: number,
    limit: number,
    search: string,
    startDate?: string,
    endDate?: string
  ): Promise<{ data: CallRegisterEntry[]; pagination: Pagination }>;
  updateStatus(
    id: string,
    status: CallRegisterStatus,
    note?: string,
    followUpDate?: Date
  ): Promise<CallRegisterEntry>;
  findById(id: string): Promise<CallRegisterEntry | null>;
}

import { CallRegisterEntry, CallRegisterFilter, CallRegisterStatus, Pagination } from "../../utils/types/domainTypes";

export interface ICallRegisterService {
  generateCallRegister(): Promise<{ created: number; skipped: number }>;
  getCallRegisterList(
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
    followUpDate?: string | Date
  ): Promise<CallRegisterEntry>;
}

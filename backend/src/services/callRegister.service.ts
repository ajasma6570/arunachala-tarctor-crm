import { ICallRegisterRepository } from "../repositories/interfaces/IcallRegister.repository";
import { NotFoundError } from "../utils/errors";
import { ErrorMessages } from "../utils/messages/errorMessages";
import {
  CallRegisterEntry,
  CallRegisterFilter,
  CallRegisterStatus,
  Pagination,
} from "../utils/types/domainTypes";
import { ICallRegisterService } from "./interfaces/IcallRegister.service";

export class CallRegisterService implements ICallRegisterService {
  constructor(private _callRegisterRepository: ICallRegisterRepository) {}

  async generateCallRegister(): Promise<{ created: number; skipped: number }> {
    return await this._callRegisterRepository.generate();
  }

  async getCallRegisterList(
    filter: CallRegisterFilter | undefined,
    status: CallRegisterStatus | undefined,
    page: number,
    limit: number,
    search: string,
    startDate?: string,
    endDate?: string,
  ): Promise<{ data: CallRegisterEntry[]; pagination: Pagination }> {
    return await this._callRegisterRepository.findAll(
      filter,
      status,
      page,
      limit,
      search,
      startDate,
      endDate,
    );
  }

  async updateStatus(
    id: string,
    status: CallRegisterStatus,
    note?: string,
    followUpDate?: string | Date,
  ): Promise<CallRegisterEntry> {
    const recordFound = await this._callRegisterRepository.findById(id);
    if (!recordFound) {
      throw new NotFoundError(
        ErrorMessages.RECORD_SERVICE_NOT_FOUND ||
          "Call register entry not found",
      );
    }
    
    const parsedDate = followUpDate ? new Date(followUpDate) : undefined;
    return await this._callRegisterRepository.updateStatus(id, status, note, parsedDate);
  }
}

import { apiRequest } from "@/lib/axios/apiRequest";
import { CallRegister, CallRegisterStatus, LogCallFormData } from "@/types/callRegister";
import { Endpoints } from "../endpoints";
import { PaginatedData } from "@/types/common";
import api from "@/lib/axios/api";

export const getAllCallRegisters = (
    filter: string,
    status: CallRegisterStatus,
    page: number,
    limit: number,
    search: string,
    startDate?: string,
    endDate?: string
) => {
    return apiRequest<PaginatedData<CallRegister>>(
        Endpoints.CALL_REGISTER.GET_ALL(filter, status, page, limit, search, startDate, endDate),
        "GET"
    );
};

export const updateCallRegisterStatus = (callRegisterId: string, data: LogCallFormData) =>
    apiRequest<null>(Endpoints.CALL_REGISTER.UPDATE_STATUS(callRegisterId), "PATCH", data);

export const exportToExcel = (filter: string, status: string, search: string, startDate?: string, endDate?: string) => {
    return api.get(
        Endpoints.CALL_REGISTER.EXPORT(filter, status, search, startDate, endDate),
        {
            responseType: "blob",
        },
    );

}


import { apiRequest } from "@/lib/axios/apiRequest";
import { DashboardFilter, DashboardSummary } from "@/types/dashboard";
import { Endpoints } from "../endpoints";

export const getDashboardSummary = (params?: {
    filter?: DashboardFilter;
    startDate?: string;
    endDate?: string;
}) =>
    apiRequest<DashboardSummary>(
        Endpoints.DASHBOARD.GET_ALL_SUMMARY,
        "GET",
        undefined,
        { params },
    );

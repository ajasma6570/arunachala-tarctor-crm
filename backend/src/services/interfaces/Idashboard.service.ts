import { DashboardMetrics } from "../../repositories/interfaces/Idashboard.repository";
import { DashboardFilter } from "../../utils/types/domainTypes";

export interface IDashboardService {
  getSummary(
    startDate?: Date,
    endDate?: Date,
    filter?: DashboardFilter,
  ): Promise<DashboardMetrics>;
}

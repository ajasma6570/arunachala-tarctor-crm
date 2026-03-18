import {
  DashboardMetrics,
  IDashboardRepository,
} from "../repositories/interfaces/Idashboard.repository";
import { IDashboardService } from "./interfaces/Idashboard.service";
import { DashboardFilter } from "../utils/types/domainTypes";

export class DashboardService implements IDashboardService {
  constructor(private _dashboardRepository: IDashboardRepository) {}

  async getSummary(
    startDate?: Date,
    endDate?: Date,
    filter?: DashboardFilter,
  ): Promise<DashboardMetrics> {
    return await this._dashboardRepository.getMetrics(
      startDate,
      endDate,
      filter,
    );
  }
}

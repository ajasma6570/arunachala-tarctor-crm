import { DashboardFilter } from "./types/domainTypes";

export const getDateRangeByFilter = (
  filter?: DashboardFilter,
  customStartDate?: string,
  customEndDate?: string,
): { startDate?: Date; endDate?: Date } => {
  const today = new Date();
  let startDate: Date | undefined;
  let endDate: Date | undefined = new Date();

  if (filter === DashboardFilter.TODAY) {
    startDate = new Date(today);
    startDate.setHours(0, 0, 0, 0);
    endDate = new Date(today);
    endDate.setHours(23, 59, 59, 999);
  } else if (filter === DashboardFilter.WEEKLY) {
    startDate = new Date(today);
    const day = startDate.getDay();
    const diff = startDate.getDate() - day + (day === 0 ? -6 : 1);
    startDate.setDate(diff);
    startDate.setHours(0, 0, 0, 0);
  } else if (filter === DashboardFilter.MONTHLY) {
    startDate = new Date(today.getFullYear(), today.getMonth(), 1);
  } else if (filter === DashboardFilter.YEARLY) {
    startDate = new Date(today.getFullYear(), 0, 1);
  } else if (filter === DashboardFilter.CUSTOM) {
    if (customStartDate) {
      startDate = new Date(customStartDate);
    }
    if (customEndDate) {
      endDate = new Date(customEndDate);
      endDate.setHours(23, 59, 59, 999);
    }
  }

  return { startDate, endDate };
};

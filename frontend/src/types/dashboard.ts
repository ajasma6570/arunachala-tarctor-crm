export interface TechnicianStat {
  technicianId: string;
  technicianName: string;
  scheduledServices: number;
  engineOilPending: number;
  transmissionOilPending: number;
  completedEngineOil: number;
  completedTransmissionOil: number;
  completedServices: number;
}

export interface TrendDataPoint {
  label: string;
  calls: number;
  servicesCompleted: number;
}

export interface DashboardSummary {
  totalCustomers: number;
  callsDone: number;
  pendingCalls: number;
  servicesBooked: number;
  pendingServices: number;
  servicesCompleted: number;
  engineOilPending: number;
  transmissionOilPending: number;
  engineOilCompleted: number;
  transmissionOilCompleted: number;
  technicianStats: TechnicianStat[];
  trendData: TrendDataPoint[];
}

export enum DashboardFilter {
    TODAY = "TODAY",
    WEEKLY = "WEEKLY",
    MONTHLY = "MONTHLY",
    YEARLY = "YEARLY",
    CUSTOM = "CUSTOM",
}

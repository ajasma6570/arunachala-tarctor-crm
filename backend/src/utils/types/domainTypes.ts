export enum Role {
  ADMIN = "ADMIN",
  STAFF = "STAFF",
}

export enum Warranty {
  IN_WARRANTY = "IN_WARRANTY",
  OUT_OF_WARRANTY = "OUT_OF_WARRANTY",
}

export enum scheduleStatus {
  BOOKED = "BOOKED",
  PENDING = "PENDING",
  REJECTED = "REJECTED",
}

export enum serviceType {
  ENGINE_OIL = "ENGINE_OIL",
  TRANSMISSION_OIL = "TRANSMISSION_OIL",
  OTHER = "OTHER",
}

export enum FilterRegister {
  OVER_DUE = "OVER_DUE",
  THREE_DAY = "THREE_DAY",
  ONE_WEEK = "ONE_WEEK",
}

export enum CallRegisterStatus {
  PENDING = "PENDING",
  CALLED = "CALLED",
  NOT_RESPOND = "NOT_RESPOND",
  ALL = "ALL",
}

export enum CallRegisterFilter {
  OVER_DUE = "OVER_DUE",
  THREE_DAY = "THREE_DAY",
  UPCOMING = "UPCOMING",
}

export enum DashboardFilter {
  TODAY = "TODAY",
  WEEKLY = "WEEKLY",
  MONTHLY = "MONTHLY",
  YEARLY = "YEARLY",
  CUSTOM = "CUSTOM",
}

export interface User {
  id: string;
  name: string;
  username: string;
  phone: string;
  email: string;
  password: string;
  isActive: boolean;
  role: Role;
  createdAt: Date;
  updatedAt?: Date;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;

  vehicle?: Vehicle | null;
}

export interface Technician {
  id: string;
  name: string;
  phone: string;
  branch: string;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vehicle {
  id: string;
  model: string;
  chassisNumber: string;
  engineNumber: string;
  saleDate: Date;
  warrantyStatus: Warranty;
  hmr: number;
  isDeleted: boolean;
  branch: string;
  customerId: string;
  createdAt: Date;
  updatedAt: Date;

  customer?: Customer | null;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface VehicleInfoForSchedule {
  name: string;
  chassisNumber: string;
  engineNumber: string;
  model: string;
  warrentyStatus: Warranty;
}
export interface ScheduleServiceData {
  id: string;
  scheduleDate: Date;
  scheduleTime: Date;
  technicianId: string;
  vehicleId: string;
  status: scheduleStatus;
  serviceType: serviceType[];
  note?: string;
  hmr: number;
  vehicle: VehicleInfoForSchedule;
  technicianName?: string;
}

export interface CustomerForRecordService {
  vehicleId?: string;
  name: string;
  chassisNumber?: string;
  phone: string;
}

export interface serviceRecord {
  id: string;
  type: serviceType[];
  serviceDate: Date;
  engineOilDueDate?: Date | null;
  transmissionOilDueDate?: Date | null;
  hmr: number;
  note?: string;
  isDeleted: boolean;

  vehicleId: string;
  technicianId: string;
  createdAt: Date;
  updatedAt: Date;

  vehicle?: Vehicle | null;
}

export interface ServiceVisit {
  id: string;
  visitDate: Date;
  notes?: string;

  vehicleId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceInfo {
  engineOilDueDate: Date;
  transmissionOilDueDate: Date;
}

export interface CallRegisterEntry {
  id: string;
  serviceId: string;
  vehicleId: string;
  engineOilDueDate?: Date | null;
  transmissionOilDueDate?: Date | null;
  status: CallRegisterStatus;
  note?: string;
  calledAt?: Date | null;
  followUpDate?: Date | null;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  vehicle?: Vehicle | null;
  service?: serviceRecord | null;
}




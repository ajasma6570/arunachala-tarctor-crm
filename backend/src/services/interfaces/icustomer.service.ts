import {
  Customer,
  CustomerForRecordService,
  Pagination,
  ServiceInfo,
  Vehicle,
} from "../../utils/types/domainTypes";

export interface ICustomerService {
  createCustomer(
    data: Omit<Customer, "id" | "createdAt" | "updatedAt" | "vehicle"> & {
      vehicle: Omit<Vehicle, "id" | "createdAt" | "updatedAt" | "customerId">;
    },
  ): Promise<string>;
  findCustomerByEmail(
    email: string,
  ): Promise<Customer & { vehicle: Vehicle | null }>;
  updateCustomer(
    customerId: string,
    data: Partial<Omit<Customer, "vehicle">> & {
      vehicle?: Partial<Omit<Vehicle, "customerId">>;
    },
  ): Promise<string>;
  getAllCustomers(
    page: number,
    limit: number,
    search: string,
  ): Promise<{
    data: (Customer & { vehicle: (Vehicle & { serviceInfo?: ServiceInfo | null }) | null })[];
    pagination: Pagination;
  }>;
  findCustomerById(
    customerId: string,
  ): Promise<Customer & { vehicle: (Vehicle & { serviceInfo?: ServiceInfo | null }) | null, serviceInfo: ServiceInfo | null }>;
  deleteCustomer(customerId: string): Promise<string>;
  findByChassisNumber(chassisNumber: string): Promise<CustomerForRecordService>;
}

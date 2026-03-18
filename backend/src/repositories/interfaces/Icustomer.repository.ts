import { Customer, Vehicle } from "../../utils/types/domainTypes";

export interface IcustomerRepository {
  createCustomer(
    data: Omit<Customer, "id" | "createdAt" | "updatedAt" | "vehicle"> & {
      vehicle: Omit<Vehicle, "id" | "createdAt" | "updatedAt" | "customerId">;
    },
  ): Promise<Customer>;
  findCustomer(
    id: string,
  ): Promise<(Customer & { vehicle: Vehicle | null }) | null>;
  findCustomerByEmail(
    email: string,
  ): Promise<(Customer & { vehicle: Vehicle | null }) | null>;
  getCustomers(
    skip: number,
    take: number,
    search: string,
  ): Promise<{
    data: (Customer & { vehicle: Vehicle | null })[];
    total: number;
  }>;
  updateCustomer(
    id: string,
    data: Partial<Omit<Customer, "vehicle">> & {
      vehicle?: Partial<Omit<Vehicle, "customerId">>;
    },
  ): Promise<Customer>;
  deleteCustomer(id: string): Promise<void>;
  findByChassisNumber(
    chassisNumber: string,
  ): Promise<(Customer & { vehicle: Vehicle | null }) | null>;
  findVehicleById(vehicleId: string): Promise<Vehicle | null>;
  findVehicleByEngineOrChassisNumber(
    engineNumber: string,
    chassisNumber: string,
  ): Promise<Vehicle | null>;

}

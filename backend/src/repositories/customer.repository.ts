import prisma from "../config/prisma";
import { Customer, Vehicle } from "../utils/types/domainTypes";
import { IcustomerRepository } from "./interfaces/Icustomer.repository";
import { Prisma, Warranty } from "../../generated/prisma";

export class CustomerRepository implements IcustomerRepository {
  async createCustomer(
    data: Omit<Customer, "id" | "createdAt" | "updatedAt" | "vehicle"> & {
      vehicle: Omit<Vehicle, "id" | "createdAt" | "updatedAt" | "customerId">;
    },
  ): Promise<Customer> {
    const { vehicle, ...customerData } = data;

    return await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.create({
        data: {
          name: customerData.name,
          email: customerData.email,
          phone: customerData.phone,
          address: customerData.address,
        },
      });

      const createdVehicle = await tx.vehicle.create({
        data: {
          model: vehicle.model,
          chassisNumber: vehicle.chassisNumber,
          engineNumber: vehicle.engineNumber,
          saleDate: vehicle.saleDate,
          warrantyStatus: vehicle.warrantyStatus as Warranty,
          branch: vehicle.branch,
          customerId: customer.id,
          hmr: vehicle.hmr,
        },
      });

      return {
        ...customer,
        vehicle: createdVehicle as unknown as Vehicle,
      } as Customer;
    });
  }

  async findCustomer(
    id: string,
  ): Promise<(Customer & { vehicle: Vehicle | null }) | null> {
    const customer = await prisma.customer.findFirst({
      where: { id, isDeleted: false },
      include: { vehicle: true },
    });
    return customer as unknown as
      | (Customer & { vehicle: Vehicle | null })
      | null;
  }

  async findCustomerByEmail(
    email: string,
  ): Promise<(Customer & { vehicle: Vehicle | null }) | null> {
    const customer = await prisma.customer.findFirst({
      where: { email, isDeleted: false },
      include: { vehicle: true },
    });
    return customer as unknown as
      | (Customer & { vehicle: Vehicle | null })
      | null;
  }

  async getCustomers(
    skip: number,
    take: number,
    search: string,
  ): Promise<{
    data: (Customer & { vehicle: Vehicle | null })[];
    total: number;
  }> {
    const whereCondition: Prisma.CustomerWhereInput = {
      isDeleted: false,
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { phone: { contains: search, mode: "insensitive" } },
          { address: { contains: search, mode: "insensitive" } },
          {
            vehicle: {
              OR: [
                { chassisNumber: { contains: search, mode: "insensitive" } },
                { engineNumber: { contains: search, mode: "insensitive" } },
                { model: { contains: search, mode: "insensitive" } },
                { branch: { contains: search, mode: "insensitive" } },
              ],
            },
          },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.customer.findMany({
        where: whereCondition,
        include: { vehicle: true },
        skip,
        take,
        orderBy: { createdAt: "desc" },
      }),
      prisma.customer.count({
        where: whereCondition,
      }),
    ]);
    return {
      data: data as unknown as (Customer & { vehicle: Vehicle | null })[],
      total,
    };
  }

  async updateCustomer(
    id: string,
    data: Partial<Omit<Customer, "vehicle">> & {
      vehicle?: Partial<Omit<Vehicle, "customerId">>;
    },
  ): Promise<Customer> {
    const { vehicle, ...customerData } = data;

    return await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.update({
        where: { id },
        data: {
          name: customerData.name,
          email: customerData.email,
          phone: customerData.phone,
          address: customerData.address,
          isDeleted: customerData.isDeleted,
        },
      });

      let updatedVehicle: Vehicle | null = null;
      if (vehicle) {
        const result = await tx.vehicle.update({
          where: { customerId: id },
          data: {
            model: vehicle.model,
            chassisNumber: vehicle.chassisNumber,
            engineNumber: vehicle.engineNumber,
            saleDate: vehicle.saleDate,
            warrantyStatus: vehicle.warrantyStatus as Warranty,
            branch: vehicle.branch,
            hmr: vehicle.hmr,
          },
        });
        updatedVehicle = result as unknown as Vehicle;
      } else {
        const result = await tx.vehicle.findFirst({
          where: { customerId: id },
        });
        updatedVehicle = result as unknown as Vehicle | null;
      }

      return {
        ...customer,
        vehicle: updatedVehicle ?? undefined,
      } as unknown as Customer;
    });
  }

  async deleteCustomer(id: string): Promise<void> {
    await prisma.customer.update({
      where: { id },
      data: { isDeleted: true },
    });
  }

  async findByChassisNumber(
    chassisNumber: string,
  ): Promise<(Customer & { vehicle: Vehicle | null }) | null> {
    const customer = await prisma.customer.findFirst({
      where: { vehicle: { chassisNumber }, isDeleted: false },
      include: { vehicle: true },
    });
    return customer as unknown as
      | (Customer & { vehicle: Vehicle | null })
      | null;
  }

  async findVehicleById(vehicleId: string): Promise<Vehicle | null> {
    const vehicle = await prisma.vehicle.findFirst({
      where: { id: vehicleId, isDeleted: false },
    });
    return vehicle as unknown as Vehicle | null;
  }

  async findVehicleByEngineOrChassisNumber(
    engineNumber: string,
    chassisNumber: string,
  ): Promise<Vehicle | null> {
    const vehicle = await prisma.vehicle.findFirst({
      where: {
        OR: [
          { engineNumber },
          { chassisNumber },
        ],
        isDeleted: false,
      },
    });
    return vehicle as unknown as Vehicle | null;
  }
}

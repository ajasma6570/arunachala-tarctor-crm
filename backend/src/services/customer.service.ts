import { IcustomerRepository } from "../repositories/interfaces/Icustomer.repository";
import { IRecordServiceRepository } from "../repositories/interfaces/IrecordService.repository";
import { BadRequestError, NotFoundError } from "../utils/errors";
import { ErrorMessages } from "../utils/messages/errorMessages";
import { SuccessMessages } from "../utils/messages/SuccessMessages";
import {
  Customer,
  CustomerForRecordService,
  Pagination,
  ServiceInfo,
  Vehicle,
} from "../utils/types/domainTypes";
import { ICustomerService } from "./interfaces/icustomer.service";

export class CustomerService implements ICustomerService {
  constructor(
    private _customerRepository: IcustomerRepository,
    private _serviceRecordRepository: IRecordServiceRepository,
  ) {}

  async createCustomer(
    data: Omit<Customer, "id" | "createdAt" | "updatedAt" | "vehicle"> & {
      vehicle: Omit<Vehicle, "id" | "createdAt" | "updatedAt" | "customerId">;
    },
  ): Promise<string> {
    const existingVehicle =
      await this._customerRepository.findVehicleByEngineOrChassisNumber(
        data.vehicle.engineNumber,
        data.vehicle.chassisNumber,
      );

    if (existingVehicle) {
      throw new BadRequestError(ErrorMessages.VEHICLE_ALREADY_EXISTS);
    }

    const customer = await this._customerRepository.createCustomer(data);
    if (!customer) {
      throw new BadRequestError(ErrorMessages.REGISTER_FAILED);
    }
    return SuccessMessages.CUSTOMER_CREATED;
  }

  async findCustomerByEmail(
    email: string,
  ): Promise<Customer & { vehicle: Vehicle | null }> {
    const customer = await this._customerRepository.findCustomerByEmail(email);
    if (!customer) {
      throw new NotFoundError(ErrorMessages.USER_NOT_FOUND);
    }
    return customer;
  }

  async updateCustomer(
    customerId: string,
    data: Partial<Omit<Customer, "vehicle">> & {
      vehicle?: Partial<Omit<Vehicle, "customerId">>;
    },
  ): Promise<string> {
    const customerExists =
      await this._customerRepository.findCustomer(customerId);
    if (!customerExists) {
      throw new BadRequestError(ErrorMessages.USER_NOT_FOUND);
    }
    const customer = await this._customerRepository.updateCustomer(
      customerId,
      data,
    );
    if (!customer) {
      throw new BadRequestError(ErrorMessages.CUSTOMER_UPDATE_FAILED);
    }
    return SuccessMessages.CUSTOMER_UPDATED;
  }

  async getAllCustomers(
    page: number,
    limit: number,
    search: string,
  ): Promise<{
    data: (Customer & {
      vehicle: (Vehicle & { serviceInfo?: ServiceInfo | null }) | null;
    })[];
    pagination: Pagination;
  }> {
    const skip = (page - 1) * limit;
    const { data, total } = await this._customerRepository.getCustomers(
      skip,
      limit,
      search,
    );

    const dataWithServiceInfo = await Promise.all(
      data.map(async (customer) => {
        if (customer.vehicle) {
          const serviceInfo =
            await this._serviceRecordRepository.findRecordInfoByVehicleId(
              customer.vehicle.id,
            );
          return {
            ...customer,
            vehicle: {
              ...customer.vehicle,
              serviceInfo,
            },
          };
        }
        return {
          ...customer,
          vehicle: null,
        };
      }),
    );

    return {
      data: dataWithServiceInfo,
      pagination: {
        total,
        limit,
        page,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findCustomerById(
    customerId: string,
  ): Promise<
    Customer & {
      vehicle: (Vehicle & { serviceInfo?: ServiceInfo | null }) | null;
      serviceInfo: ServiceInfo | null;
    }
  > {
    const customer = await this._customerRepository.findCustomer(customerId);
    if (!customer) throw new NotFoundError(ErrorMessages.CUSTOMER_NOT_FOUND);

    let serviceInfo: ServiceInfo | null = null;
    if (customer.vehicle) {
      serviceInfo =
        await this._serviceRecordRepository.findRecordInfoByVehicleId(
          customer.vehicle.id,
        );
    }

    return {
      ...customer,
      serviceInfo,
      vehicle: customer.vehicle
        ? {
            ...customer.vehicle,
            serviceInfo,
          }
        : null,
    };
  }

  async deleteCustomer(customerId: string): Promise<string> {
    const customer = await this._customerRepository.findCustomer(customerId);
    if (!customer) throw new BadRequestError(ErrorMessages.CUSTOMER_NOT_FOUND);
    await this._customerRepository.deleteCustomer(customerId);
    return SuccessMessages.CUSTOMER_DELETED;
  }

  async findByChassisNumber(
    chassisNumber: string,
  ): Promise<CustomerForRecordService> {
    const customer =
      await this._customerRepository.findByChassisNumber(chassisNumber);
    if (!customer) throw new NotFoundError(ErrorMessages.CUSTOMER_NOT_FOUND);
    return {
      vehicleId: customer.vehicle?.id,
      chassisNumber: customer.vehicle?.chassisNumber,
      name: customer.name,
      phone: customer.phone,
    };
  }
}

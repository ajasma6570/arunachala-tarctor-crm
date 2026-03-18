import { apiRequest } from "@/lib/axios/apiRequest";
import { Customer, FindCustomerResponse, CreateCustomerPayload, UpdateCustomerPayload } from "@/types/customer";
import { Endpoints } from "../endpoints";
import { PaginatedData } from "@/types/common";

export const getAllCustomers = (page: number, limit: number, search: string) =>
    apiRequest<PaginatedData<Customer>>(Endpoints.CUSTOMER.GET_ALL(page, limit, search), "GET");

export const getCustomerById = (customerId: string) =>
    apiRequest<Customer>(Endpoints.CUSTOMER.GET_BY_ID(customerId), "GET");

export const createCustomer = (data: CreateCustomerPayload) =>
    apiRequest<Customer>(Endpoints.CUSTOMER.CREATE, "POST", data);

export const updateCustomer = (customerId: string, data: UpdateCustomerPayload) =>
    apiRequest<Customer>(Endpoints.CUSTOMER.UPDATE(customerId), "PATCH", data);

export const deleteCustomer = (customerId: string) =>
    apiRequest<null>(Endpoints.CUSTOMER.DELETE(customerId), "DELETE");

export const findCustomerByChassis = (chassisNumber: string) =>
    apiRequest<FindCustomerResponse>(Endpoints.CUSTOMER.FIND_BY_CHASSIS(chassisNumber), "GET");
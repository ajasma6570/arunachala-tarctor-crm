import { ServiceInfo } from "./customer"
import { ServiceRecord } from "./serviceRecord"

export type CallRegisterStatus =
    | "PENDING"
    | "CALLED"
    | "NOT_RESPOND"
    | "ALL"


export interface Vehicle {
    id: string;
    model: string;
    chassisNumber: string;
    engineNumber: string;
    saleDate: string;
    warrantyStatus: "IN_WARRANTY" | "OUT_OF_WARRANTY";
    branch: string;
    hmr: number;
    customerId: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    serviceInfo?: ServiceInfo | null;
}
interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    status?: "overdue" | "due-soon" | "up-to-date";
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    vehicle: Vehicle;
}


export interface CallRegister {
    id: string
    serviceId: string
    vehicleId: string
    engineOilDueDate: string
    transmissionOilDueDate: string
    status: CallRegisterStatus
    followUpDate: string | null
    note: string | null
    calledAt: string | null
    isDeleted: boolean
    createdAt: string
    updatedAt: string

    vehicle: {
        id: string;
        model: string;
        chassisNumber: string;
        engineNumber: string;
        saleDate: string;
        warrantyStatus: "IN_WARRANTY" | "OUT_OF_WARRANTY";
        branch: string;
        hmr: number;
        customerId: string;
        isDeleted: boolean;
        createdAt: string;
        updatedAt: string;
        serviceInfo?: ServiceInfo | null;
        customer: Customer
    }

    service: ServiceRecord
}

export interface LogCallFormData {
    vehicleId: string
    status: CallRegisterStatus
    calledAt?: string
    followUpDate?: string
    note?: string
}
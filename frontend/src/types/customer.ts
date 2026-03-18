export interface ServiceInfo {
    engineOilDueDate: string;
    transmissionOilDueDate: string;
}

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

export interface Customer {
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

export interface CreateCustomerPayload {
    name: string;
    phone: string;
    email?: string;
    address: string;
    vehicle: {
        model: string;
        chassisNumber: string;
        engineNumber: string;
        saleDate: string;
        warrantyStatus: "IN_WARRANTY" | "OUT_OF_WARRANTY";
        branch: string;
        hmr: number;
    };
}

export type UpdateCustomerPayload = Partial<CreateCustomerPayload>;

export interface CustomerTableData {
    id: string;
    name: string;
    email: string;
    phone: string;
    branch: string;
    address: string;
    vehicleModel: string;
    vehicleChassisNumber: string;
    vehicleEngineNumber: string;
    vehicleSaleDate: Date;
    vehicleWarrantyStatus: "IN_WARRANTY" | "OUT_OF_WARRANTY";
}

export interface FindCustomerResponse {
    chassisNumber: string;
    name: string;
    phone: string;
    vehicleId: string;
}
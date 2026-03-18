export enum serviceType {
    ENGINE_OIL = "ENGINE_OIL",
    TRANSMISSION_OIL = "TRANSMISSION_OIL",
    OTHER = "OTHER",
}

export interface ServiceRecord {
    id: string;
    type: serviceType[];
    serviceDate: string;
    engineOilDueDate: string | null;
    transmissionOilDueDate: string | null;
    hmr: number;
    note?: string;
    vehicleId: string;
    technicianId: string;
    createdAt: string;
    updatedAt: string;
    technician?: {
        id: string;
        name: string;
    };
    vehicle?: {
        id: string;
        model: string;
        chassisNumber: string;
        customer?: {
            id: string;
            name: string;
            phone: string;
        };
    };
}

export interface CreateServiceRecordDTO {
    serviceType: serviceType[];
    serviceDate: string;
    engineOilDueDate: string | null;
    transmissionOilDueDate: string | null;
    hmr: number;
    note?: string;
    vehicleId: string;
    technicianId: string;
}

export type UpdateServiceRecordDTO = Partial<CreateServiceRecordDTO>;

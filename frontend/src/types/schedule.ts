export interface Schedule {
    id: string;
    customerId: string;
    technicianId: string;
    vehicleId: string;
    serviceId?: string;
    scheduleDate: string;
    scheduleTime: string;
    status: string;
    serviceType: string[];
    note: string;
    hmr: number;
    createdAt: string;
    updatedAt: string;

    vehicle?: {
        chassisNumber: string;
        model: string;
        warrantyStatus: string;
        name: string;
        engineNumber: string;
    }

    technicianName?: string;
}
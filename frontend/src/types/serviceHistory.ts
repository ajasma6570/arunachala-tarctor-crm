export interface ServiceHistoryEntry {
    id: string;
    customerName: string;
    chassisNumber: string;
    tractorModel: string;
    lastServiceDate: string;
    hmr: number;
    serviceType: string;
    status: "Completed" | "Pending" | "Cancelled";
}

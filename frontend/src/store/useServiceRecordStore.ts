import { ServiceRecord } from "@/types/serviceRecord";
import { create } from "zustand";

interface ServiceRecordStore {
    modal: {
        open: boolean;
        mode: "CREATE" | "EDIT";
        record: ServiceRecord | null;
        vehicleId: string | null;
        customerName: string | null;
        chassisNumber: string | null;
        initialServiceTypes: string[];
        technicianId: string | null;
    };

    openModal: (
        mode: "CREATE" | "EDIT",
        record?: ServiceRecord | null,
        vehicleId?: string | null,
        customerName?: string | null,
        chassisNumber?: string | null,
        initialServiceTypes?: string[],
        technicianId?: string | null,
    ) => void;
    closeModal: () => void;
}

export const useServiceRecordStore = create<ServiceRecordStore>((set) => ({
    modal: {
        open: false,
        mode: "CREATE",
        record: null,
        vehicleId: null,
        customerName: null,
        chassisNumber: null,
        initialServiceTypes: [],
        technicianId: null,
    },

    openModal: (
        mode,
        record = null,
        vehicleId = null,
        customerName = null,
        chassisNumber = null,
        initialServiceTypes = [],
        technicianId = null,
    ) =>
        set({
            modal: {
                open: true,
                mode,
                record,
                vehicleId,
                customerName,
                chassisNumber,
                initialServiceTypes,
                technicianId,
            },
        }),

    closeModal: () =>
        set({
            modal: {
                open: false,
                mode: "CREATE",
                record: null,
                vehicleId: null,
                customerName: null,
                chassisNumber: null,
                initialServiceTypes: [],
                technicianId: null,
            },
        }),
}));

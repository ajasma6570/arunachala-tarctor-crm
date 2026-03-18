import { create } from "zustand";
import { Schedule } from "@/types/schedule";
import { Customer } from "@/types/customer";

interface ScheduleStore {
    modal: {
        open: boolean;
        view: boolean;
        schedule: Schedule | null;
        mode: 'CREATE' | 'EDIT' | 'VIEW' | null;
        customer: Customer | null;
    };

    openModal: (mode: 'CREATE' | 'EDIT' | 'VIEW' | null, schedule?: Schedule | null, customer?: Customer | null) => void;
    closeModal: () => void;

    openViewModal: (schedule: Schedule) => void;
    closeViewModal: () => void;
}

export const useScheduleStore = create<ScheduleStore>((set) => ({
    modal: {
        open: false,
        schedule: null,
        mode: null,
        view: false,
        customer: null,
    },

    openModal: (mode, schedule = null, customer = null) =>
        set({
            modal: {
                open: true,
                view: false,
                schedule,
                mode,
                customer,
            },
        }),


    closeModal: () =>
        set({
            modal: {
                open: false,
                view: false,
                schedule: null,
                mode: null,
                customer: null,
            },
        }),

    openViewModal: (schedule: Schedule) =>
        set({
            modal: {
                open: false,
                view: true,
                schedule,
                mode: "VIEW",
                customer: null,
            },
        }),


    closeViewModal: () =>
        set({
            modal: {
                open: false,
                view: false,
                schedule: null,
                mode: null,
                customer: null,
            },
        }),
}));
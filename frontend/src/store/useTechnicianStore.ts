import { create } from "zustand";
import { Technician } from "@/types/technician";

interface TechnicianStore {
    // User Modal
    modal: {
        open: boolean;
        data: Technician | null;
    };

    // Actions
    openModal: (technician?: Technician | null) => void;
    closeModal: () => void;
}

export const useTechnicianStore = create<TechnicianStore>((set) => ({
    modal: {
        open: false,
        data: null,
    },

    openModal: (technician = null) =>
        set({
            modal: {
                open: true,
                data: technician,
            },
        }),

    closeModal: () =>
        set({
            modal: {
                open: false,
                data: null,
            },
        }),
}));
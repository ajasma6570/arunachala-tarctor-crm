import { create } from "zustand";
import { Customer } from "@/types/customer";

interface CustomerStore {
    modal: {
        open: boolean;
        customer: Customer | null;
    };

    openModal: (customer?: Customer | null) => void;
    closeModal: () => void;
}

export const useCustomerStore = create<CustomerStore>((set) => ({
    modal: {
        open: false,
        customer: null,
    },

    deleteDialog: {
        open: false,
        customer: null,
    },

    openModal: (customer = null) =>
        set({
            modal: {
                open: true,
                customer,
            },
        }),

    closeModal: () =>
        set({
            modal: {
                open: false,
                customer: null,
            },
        }),
}));
import { create } from "zustand";
import { User } from "@/types/user";

interface UserStore {
    // User Modal
    modal: {
        open: boolean;
        user: User | null;
    };

    // Actions
    openModal: (user?: User | null) => void;
    closeModal: () => void;
}

export const useUserStore = create<UserStore>((set) => ({
    modal: {
        open: false,
        user: null,
    },

    openModal: (user = null) =>
        set({
            modal: {
                open: true,
                user,
            },
        }),

    closeModal: () =>
        set({
            modal: {
                open: false,
                user: null,
            },
        }),
}));
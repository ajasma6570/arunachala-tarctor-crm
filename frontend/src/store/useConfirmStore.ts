import { create } from "zustand";

interface ConfirmStore {
    isOpen: boolean;
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
    openConfirm: (options: {
        title: string;
        description: string;
        onConfirm: () => Promise<void>;
    }) => void;
    closeConfirm: () => void;
}

export const useConfirmStore = create<ConfirmStore>((set) => ({
    isOpen: false,
    title: "",
    description: "",
    onConfirm: async () => { },
    openConfirm: ({ title, description, onConfirm }) =>
        set({
            isOpen: true,
            title,
            description,
            onConfirm,
        }),
    closeConfirm: () =>
        set({
            isOpen: false,
            title: "",
            description: "",
            onConfirm: async () => { },
        }),
}));

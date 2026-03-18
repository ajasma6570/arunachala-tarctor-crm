"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useConfirmStore } from "@/store/useConfirmStore";

interface ConfirmDeleteDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  description?: string;
  itemName?: string;
  onConfirm?: () => Promise<void>;
}

export default function ConfirmDeleteDialog({
  open: propOpen,
  onOpenChange: propOnOpenChange,
  title: propTitle,
  description: propDescription,
  itemName,
  onConfirm: propOnConfirm,
}: ConfirmDeleteDialogProps) {
  const global = useConfirmStore();

  const open = propOpen ?? global.isOpen;
  const onOpenChange = propOnOpenChange ?? ((o) => !o && global.closeConfirm());
  const title = (propTitle ?? global.title) || "Are you absolutely sure?";
  const description =
    (propDescription ?? global.description) || "This action cannot be undone.";
  const onConfirm = propOnConfirm ?? global.onConfirm;

  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            {description}
            {itemName && (
              <>
                {" "}
                This will permanently delete <strong>{itemName}</strong>.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>

          <AlertDialogAction
            onClick={handleConfirm}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

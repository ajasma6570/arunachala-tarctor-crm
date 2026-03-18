"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useScheduleStore } from "@/store/useScheduleStore";
import { formatScheduleTime } from "@/utils/formatTime";
import { format } from "date-fns";
import { User, Tractor } from "lucide-react";

export function ViewScheduleModal() {
  const { modal, closeViewModal } = useScheduleStore();

  return (
    <Dialog open={modal.view} onOpenChange={closeViewModal}>
      <DialogContent className="p-6 max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Service Schedule Details</DialogTitle>
        </DialogHeader>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />{" "}
              <p className="text-sm text-muted-foreground">Customer Name</p>
            </div>
            <p className="font-medium">{modal.schedule?.vehicle?.name}</p>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Tractor className="w-5 h-5 text-green-600" />
              <p className="text-sm text-muted-foreground">
                Vehicle Chassis Number
              </p>
            </div>{" "}
            <p className="font-medium">
              {modal.schedule?.vehicle?.chassisNumber}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Schedule Date</p>
            <p className="font-medium">
              {format(
                new Date(modal.schedule?.scheduleDate || ""),
                "yyyy-MM-dd",
              )}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Schedule Time</p>
            <p className="font-medium">
              {formatScheduleTime(modal.schedule?.scheduleTime)}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Technician</p>
            <p className="font-medium">{modal.schedule?.technicianName}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Status</p>
            <p className="font-medium">{modal.schedule?.status}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Service Type</p>
            <p className="font-medium">
              {modal.schedule?.serviceType?.join(", ")}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Current Hours (HMR)</p>
            <p className="font-medium">{modal.schedule?.hmr}</p>
          </div>

          <div className="md:col-span-2">
            <p className="text-sm text-muted-foreground">Notes</p>
            <p className="font-medium">{modal.schedule?.note || "-"}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

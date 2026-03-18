"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/custom/Form/form-select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Customer } from "@/types/customer";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useScheduleStore } from "@/store/useScheduleStore";
import { CallRegister, CallRegisterStatus } from "@/types/callRegister";
import { updateCallRegisterStatus } from "@/lib/api/callRegister";

interface LogCallModalProps {
  open: boolean;
  entry: CallRegister | null;
  onClose: () => void;
}

const STATUS_OPTIONS: { label: string; value: CallRegisterStatus }[] = [
  { label: "Called", value: "CALLED" },
  { label: "No Response", value: "NOT_RESPOND" },
  { label: "Pending", value: "PENDING" },
];

export function LogCallModal({ open, entry, onClose }: LogCallModalProps) {
  const queryClient = useQueryClient();
  const { openModal } = useScheduleStore();
  const [status, setStatus] = useState<CallRegisterStatus>(
    entry?.status ?? "PENDING",
  );
  const [followUpDate, setFollowUpDate] = useState(entry?.followUpDate ?? "");
  const [note, setNote] = useState(entry?.note ?? "");
  const [loading, setLoading] = useState(false);

  const saveCallLog = async () => {
    if (!entry) return false;
    const payload = {
      vehicleId: entry.vehicleId,
      status,
      followUpDate: followUpDate || undefined,
      note: note || undefined,
    };
    const res = await updateCallRegisterStatus(entry.id, payload);
    if (res.success) {
      queryClient.invalidateQueries({ queryKey: ["callRegisters"] });
      return true;
    } else {
      toast.error(res.message ?? "Failed to log call");
      return false;
    }
  };

  const handleScheduleService = async () => {
    if (!entry) return;
    setLoading(true);
    const saved = await saveCallLog();
    setLoading(false);
    if (!saved) return;

    toast.success("Call logged — opening schedule");
    const customer: Customer = {
      id: entry.vehicle.customer.id,
      name: entry.vehicle.customer.name,
      phone: entry.vehicle.customer.phone,
      email: entry.vehicle.customer.email,
      address: entry.vehicle.customer.address,
      isDeleted: entry.vehicle.customer.isDeleted,
      createdAt: entry.vehicle.customer.createdAt,
      updatedAt: entry.vehicle.customer.updatedAt,
      vehicle: {
        id: entry.vehicle.id,
        model: entry.vehicle.model,
        chassisNumber: entry.vehicle.chassisNumber,
        engineNumber: entry.vehicle.engineNumber,
        saleDate: entry.vehicle.saleDate,
        warrantyStatus: entry.vehicle.warrantyStatus,
        branch: entry.vehicle.branch,
        hmr: entry.vehicle.hmr,
        customerId: entry.vehicle.customerId,
        isDeleted: entry.vehicle.isDeleted,
        createdAt: entry.vehicle.createdAt,
        updatedAt: entry.vehicle.updatedAt,
      },
    };
    onClose();
    openModal("CREATE", null, customer);
  };

  const handleSubmit = async () => {
    if (!entry) return;
    if (status === "CALLED") {
      await handleScheduleService();
      return;
    }
    setLoading(true);
    const saved = await saveCallLog();
    setLoading(false);
    if (saved) {
      toast.success("Call logged successfully");
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Log Call</DialogTitle>
          <DialogDescription>
            {entry
              ? `${entry.vehicle.customer.name} — ${entry.vehicle.chassisNumber}`
              : "Log a call for this customer"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <FormSelect
            label="Call Status"
            id="call-status"
            value={status}
            onValueChange={(v) => setStatus(v as CallRegisterStatus)}
            options={STATUS_OPTIONS}
          />

          <div className="space-y-1">
            <Label htmlFor="follow-up">Follow-up Date (optional)</Label>
            <Input
              id="follow-up"
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="note">Notes (optional)</Label>
            <Textarea
              id="note"
              placeholder="Add a note about this call..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading}
              title={
                status === "CALLED"
                  ? "Save call log and open schedule"
                  : undefined
              }
            >
              {loading
                ? "Saving..."
                : status === "CALLED"
                  ? "Save & Schedule"
                  : "Save Call Log"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

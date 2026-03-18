"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tractor, User, Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { FormInput } from "../../Form/form-input";
import { useState, useEffect } from "react";
import { FormDatePicker } from "../../Form/form-date-picker";
import { FormTimePicker } from "../../Form/form-time-picker";
import { FormSelect } from "../../Form/form-select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { findCustomerByChassis } from "@/lib/api/customer";
import { getAllTechnicians } from "@/lib/api/technician";
import { ApiResponse } from "@/types/common";
import { Technician } from "@/types/technician";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { createSchedule, updateSchedule } from "@/lib/api/schedule";
import { useScheduleStore } from "@/store/useScheduleStore";
import { format } from "date-fns";
import { FindCustomerResponse } from "@/types/customer";

type ServiceScheduleFormData = {
  scheduleDate: string;
  scheduleTime: string;
  technicianId: string;
  status: string;
  serviceType: string[];
  note: string;
  hmr: number;
};

const defaultFormValues: ServiceScheduleFormData = {
  scheduleDate: "",
  scheduleTime: "10:00",
  technicianId: "",
  status: "",
  serviceType: [],
  note: "",
  hmr: 0,
};

const serviceOptions = [
  { value: "ENGINE_OIL", label: "Engine Oil" },
  { value: "TRANSMISSION_OIL", label: "Transmission Oil" },
  { value: "OTHER", label: "Other" },
];

export function ServiceSchedule() {
  const queryClient = useQueryClient();
  const { modal, closeModal } = useScheduleStore();
  const { open, mode, schedule, customer } = modal;

  const [formData, setFormData] =
    useState<ServiceScheduleFormData>(defaultFormValues);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [chassisInput, setChassisInput] = useState("");
  const [foundCustomer, setFoundCustomer] =
    useState<FindCustomerResponse | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  const isCreateFromSchedulePage = mode === null;
  const isCreateFromCustomerPage = mode === "CREATE";
  const isEdit = mode === "EDIT";

  const displayName = isCreateFromSchedulePage
    ? foundCustomer?.name
    : isCreateFromCustomerPage
      ? customer?.name
      : schedule?.vehicle?.name;

  const displayChassis = isCreateFromSchedulePage
    ? foundCustomer?.chassisNumber
    : isCreateFromCustomerPage
      ? customer?.vehicle?.chassisNumber
      : schedule?.vehicle?.chassisNumber;

  const modalTitle = isEdit ? "Edit Service Schedule" : "Schedule Service";

  const { data: techniciansList } = useQuery<ApiResponse<Technician[]>>({
    queryKey: ["technicians"],
    queryFn: getAllTechnicians,
    refetchOnWindowFocus: true,
  });

  const technicianOptions =
    techniciansList?.data?.map((tech: Technician) => ({
      value: tech.id,
      label: tech.name,
    })) || [];

  useEffect(() => {
    if (!open) {
      setFormData(defaultFormValues);
      setChassisInput("");
      setFoundCustomer(null);
      return;
    }

    if (mode === "EDIT" && schedule) {
      setFormData({
        scheduleDate: schedule.scheduleDate
          ? format(new Date(schedule.scheduleDate), "yyyy-MM-dd")
          : "",
        scheduleTime: schedule.scheduleTime
          ? (() => {
              const date = new Date(schedule.scheduleTime);
              const hh = String(date.getUTCHours()).padStart(2, "0");
              const mm = String(date.getUTCMinutes()).padStart(2, "0");
              return `${hh}:${mm}`;
            })()
          : "",
        technicianId: schedule.technicianId || "",
        status: schedule.status || "",
        serviceType: schedule.serviceType || [],
        note: schedule.note || "",
        hmr: schedule.hmr || 0,
      });
    } else {
      setFormData({
        ...defaultFormValues,
        scheduleTime: "10:00",
      });
      setChassisInput("");
      setFoundCustomer(null);
    }
  }, [open, mode, schedule]);

  const handleChassisSearch = async () => {
    if (!chassisInput.trim()) return;
    setSearchLoading(true);
    try {
      const result = await findCustomerByChassis(chassisInput.trim());
      if (result.success && result.data) {
        setFoundCustomer({
          chassisNumber: result.data.chassisNumber,
          name: result.data.name,
          phone: result.data.phone,
          vehicleId: result.data.vehicleId,
        });
        setSearchError(null);
        toast.success("Customer found");
      } else {
        setSearchError(result.message || "Customer not found");
        toast.error(result.message || "Customer not found");
        setFoundCustomer(null);
        setSearchLoading(false);
        return;
      }
    } catch {
      toast.error("Error searching for customer");
    } finally {
      setSearchLoading(false);
    }
  };

  const toggleServiceType = (value: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      serviceType: checked
        ? [...prev.serviceType, value]
        : prev.serviceType.filter((t) => t !== value),
    }));
  };

  const getVehicleId = () => {
    if (isCreateFromSchedulePage) return foundCustomer?.vehicleId;
    if (isCreateFromCustomerPage) return customer?.vehicle?.id;
    return schedule?.vehicleId;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        vehicleId: getVehicleId(),
        scheduleDate: formData.scheduleDate,
        scheduleTime: formData.scheduleTime,
        technicianId: formData.technicianId,
        status: formData.status,
        serviceType: formData.serviceType,
        note: formData.note,
        hmr: formData.hmr,
      };

      const result =
        isEdit && schedule
          ? await updateSchedule(schedule.id, payload)
          : await createSchedule(payload);

      if (result.success) {
        toast.success(
          `Schedule ${isEdit ? "updated" : "created"} successfully`,
        );
        queryClient.invalidateQueries({ queryKey: ["schedules"] });
        closeModal();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={closeModal}>
      <DialogContent className="p-6 max-h-[92vh] overflow-y-auto sm:max-w-3xl!">
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-xl font-semibold">
            {modalTitle}
          </DialogTitle>

          <DialogDescription className="flex  items-center gap-4">
            <span className="flex items-center gap-1">
              {" "}
              <User className="w-5 h-5 text-blue-600" /> {displayName}
            </span>

            <span className="flex items-center gap-1">
              {" "}
              <Tractor className="w-5 h-5 text-green-600" /> {displayChassis}
            </span>
          </DialogDescription>
        </DialogHeader>

        <Separator />

        {isCreateFromSchedulePage && (
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              Find Customer by Chassis Number
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-muted/50 rounded-lg">
              <FormInput
                label="Search Chassis Number"
                id="chassisSearch"
                placeholder="Enter and press Enter"
                value={chassisInput}
                onChange={(e) => setChassisInput(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  (e.preventDefault(), handleChassisSearch())
                }
              />

              {searchLoading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching...
                </div>
              ) : (
                <>
                  <FormInput
                    label="Customer Name"
                    id="customerName"
                    value={foundCustomer?.name || ""}
                    disabled
                    className={searchError ? "border-red-500" : ""}
                  />
                  <FormInput
                    label="Phone Number"
                    id="customerPhone"
                    value={foundCustomer?.phone || ""}
                    disabled
                    className={`${searchError ? "border-red-500!" : ""}`}
                  />
                </>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormDatePicker
              label="Schedule Date"
              id="scheduleDate"
              value={
                formData.scheduleDate
                  ? new Date(formData.scheduleDate)
                  : undefined
              }
              onValueChange={(date) =>
                setFormData({
                  ...formData,
                  scheduleDate: date ? format(date, "yyyy-MM-dd") : "",
                })
              }
              placeholder="Select date"
              required
              minDate={new Date(new Date().setHours(0, 0, 0, 0))}
            />

            <FormTimePicker
              label="Schedule Time"
              id="scheduleTime"
              value={formData.scheduleTime}
              onValueChange={(time) =>
                setFormData({ ...formData, scheduleTime: time || "" })
              }
              required
            />

            {/* Service Type checkboxes */}
            <div className="flex flex-col space-y-2">
              <Label>
                Service Type<span className="text-red-500">*</span>
              </Label>
              <div className="flex flex-wrap gap-4 pt-1">
                {serviceOptions.map(({ value, label }) => (
                  <label
                    key={value}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Checkbox
                      id={`serviceType-${value}`}
                      checked={formData.serviceType.includes(value)}
                      onCheckedChange={(checked) =>
                        toggleServiceType(value, !!checked)
                      }
                    />
                    <span className="text-sm">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <FormSelect
              label="Assign Technician"
              id="technicianId"
              value={formData.technicianId}
              onValueChange={(value) =>
                setFormData({ ...formData, technicianId: value as string })
              }
              options={technicianOptions}
              placeholder="Select a technician"
              required
            />

            <FormInput
              label="Current Hours (HMR)"
              id="hmr"
              placeholder="Enter current hours"
              type="number"
              required
              value={formData.hmr}
              onChange={(e) =>
                setFormData({ ...formData, hmr: Number(e.target.value) })
              }
            />

            <FormSelect
              label="Booking Status"
              id="bookingStatus"
              value={formData.status}
              onValueChange={(value) =>
                setFormData({ ...formData, status: value as string })
              }
              options={[
                { value: "BOOKED", label: "Booked" },
                { value: "PENDING", label: "Pending" },
                { value: "REJECTED", label: "Rejected" },
              ]}
              placeholder="Select booking status"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">
              Notes<span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="notes"
              placeholder="Enter any relevant notes..."
              value={formData.note}
              onChange={(e) =>
                setFormData({ ...formData, note: e.target.value })
              }
              rows={3}
              className="resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? isEdit
                  ? "Updating..."
                  : "Scheduling..."
                : isEdit
                  ? "Update Schedule"
                  : "Create Schedule"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

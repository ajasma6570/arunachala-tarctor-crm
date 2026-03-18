"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tractor, User, Loader2, Search } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { FormInput } from "../../Form/form-input";
import { useState, useEffect } from "react";
import { FormDatePicker } from "../../Form/form-date-picker";
import { FormSelect } from "../../Form/form-select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { format, addMonths, addYears, parseISO } from "date-fns";
import { useServiceRecordStore } from "@/store/useServiceRecordStore";
import { serviceType } from "@/types/serviceRecord";
import {
  createServiceRecord,
  updateServiceRecord,
} from "@/lib/api/serviceRecord";
import { findCustomerByChassis } from "@/lib/api/customer";
import { FindCustomerResponse } from "@/types/customer";
import { getAllTechnicians } from "@/lib/api/technician";
import { ApiResponse } from "@/types/common";
import { Technician } from "@/types/technician";

type RecordServiceFormData = {
  serviceType: serviceType[];
  serviceDate: string;
  engineOilDueDate: string | null;
  transmissionOilDueDate: string | null;
  hmr: number;
  note: string;
  technicianId: string;
};

const defaultFormValues: RecordServiceFormData = {
  serviceType: [],
  serviceDate: format(new Date(), "yyyy-MM-dd"),
  engineOilDueDate: null,
  transmissionOilDueDate: null,
  hmr: 0,
  note: "",
  technicianId: "",
};

const serviceOptions = [
  { value: serviceType.ENGINE_OIL, label: "Engine Oil" },
  { value: serviceType.TRANSMISSION_OIL, label: "Transmission Oil" },
  { value: serviceType.OTHER, label: "Other" },
];

export function RecordService() {
  const queryClient = useQueryClient();
  const { modal, closeModal } = useServiceRecordStore();
  const {
    open,
    mode,
    record,
    vehicleId,
    customerName,
    chassisNumber,
    technicianId,
  } = modal;

  const [formData, setFormData] =
    useState<RecordServiceFormData>(defaultFormValues);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Technicians list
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

  // Search state
  const [chassisInput, setChassisInput] = useState("");
  const [foundCustomer, setFoundCustomer] =
    useState<FindCustomerResponse | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  const isSearchNeeded = !vehicleId && mode !== "EDIT";

  const displayCustomerName = isSearchNeeded
    ? foundCustomer?.name
    : customerName;
  const displayChassisNumber = isSearchNeeded
    ? foundCustomer?.chassisNumber
    : chassisNumber;

  useEffect(() => {
    if (!open) {
      setFormData(defaultFormValues);
      setChassisInput("");
      setFoundCustomer(null);
      setSearchError(null);
      return;
    }

    if (mode === "EDIT" && record) {
      setFormData({
        serviceType: record.type,
        serviceDate: format(parseISO(record.serviceDate), "yyyy-MM-dd"),
        engineOilDueDate: record.engineOilDueDate
          ? format(parseISO(record.engineOilDueDate), "yyyy-MM-dd")
          : null,
        transmissionOilDueDate: record.transmissionOilDueDate
          ? format(parseISO(record.transmissionOilDueDate), "yyyy-MM-dd")
          : null,
        hmr: record.hmr,
        note: record.note || "",
        technicianId: record.technicianId,
      });
      return;
    }

    const initialTypes = (modal.initialServiceTypes || []) as serviceType[];
    const today = new Date();

    let engineOilDate: string | null = null;
    let transmissionOilDate: string | null = null;

    if (initialTypes.includes(serviceType.ENGINE_OIL)) {
      engineOilDate = format(addMonths(today, 3), "yyyy-MM-dd");
    }
    if (initialTypes.includes(serviceType.TRANSMISSION_OIL)) {
      transmissionOilDate = format(addYears(today, 1), "yyyy-MM-dd");
    }

    setFormData({
      ...defaultFormValues,
      serviceType: initialTypes,
      serviceDate: format(today, "yyyy-MM-dd"),
      engineOilDueDate: engineOilDate,
      transmissionOilDueDate: transmissionOilDate,
      technicianId: technicianId || "",
    });
  }, [open, mode, record, modal.initialServiceTypes, technicianId]);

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
      }
    } catch {
      toast.error("Error searching for customer");
    } finally {
      setSearchLoading(false);
    }
  };

  const toggleServiceType = (value: serviceType, checked: boolean) => {
    setFormData((prev) => {
      const newTypes = checked
        ? [...prev.serviceType, value]
        : prev.serviceType.filter((t) => t !== value);

      let engineOilDueDate = prev.engineOilDueDate;
      let transmissionOilDueDate = prev.transmissionOilDueDate;

      if (checked) {
        if (value === serviceType.ENGINE_OIL) {
          engineOilDueDate = format(addMonths(new Date(), 3), "yyyy-MM-dd");
        }
        if (value === serviceType.TRANSMISSION_OIL) {
          transmissionOilDueDate = format(
            addYears(new Date(), 1),
            "yyyy-MM-dd",
          );
        }
      } else {
        if (value === serviceType.ENGINE_OIL) {
          engineOilDueDate = null;
        }
        if (value === serviceType.TRANSMISSION_OIL) {
          transmissionOilDueDate = null;
        }
      }

      return {
        ...prev,
        serviceType: newTypes,
        engineOilDueDate,
        transmissionOilDueDate,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetVehicleId =
      vehicleId || foundCustomer?.vehicleId || record?.vehicleId;

    if (!targetVehicleId) {
      toast.error("Please search and find a customer first");
      return;
    }

    if (formData.serviceType.length === 0) {
      toast.error("Please select at least one service type");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        vehicleId: targetVehicleId,
        serviceType: formData.serviceType,
        serviceDate: formData.serviceDate,
        engineOilDueDate: formData.serviceType.includes(serviceType.ENGINE_OIL)
          ? formData.engineOilDueDate
          : null,
        transmissionOilDueDate: formData.serviceType.includes(
          serviceType.TRANSMISSION_OIL,
        )
          ? formData.transmissionOilDueDate
          : null,
        hmr: formData.hmr,
        note: formData.note,
        technicianId: formData.technicianId || (technicianId as string),
      };

      const result =
        mode === "EDIT" && record
          ? await updateServiceRecord(record.id, payload)
          : await createServiceRecord(payload);

      if (result.success) {
        toast.success(
          mode === "EDIT"
            ? "Service record updated successfully"
            : "Service record created successfully",
        );
        queryClient.invalidateQueries({
          queryKey: ["serviceRecords"],
        });
        queryClient.invalidateQueries({
          queryKey: ["serviceRecords", vehicleId],
        });
        queryClient.invalidateQueries({
          queryKey: ["dashboard"],
        });
        queryClient.invalidateQueries({
          queryKey: ["schedules"],
        });
        closeModal();
      } else {
        toast.error(
          result.message ||
            `Failed to ${mode === "EDIT" ? "update" : "create"} service record`,
        );
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={closeModal}>
      <DialogContent className="p-6 max-h-[92vh] overflow-y-auto sm:max-w-2xl!">
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-xl font-semibold">
            {mode === "EDIT" ? "Edit Service Record" : "Record New Service"}
          </DialogTitle>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <User className="w-4 h-4 text-blue-600" />{" "}
              {mode === "EDIT"
                ? record?.vehicle?.customer?.name
                : displayCustomerName || "N/A"}
            </span>
            <span className="flex items-center gap-1">
              <Tractor className="w-4 h-4 text-green-600" />{" "}
              {mode === "EDIT"
                ? record?.vehicle?.chassisNumber
                : displayChassisNumber || "N/A"}
            </span>
          </div>
        </DialogHeader>

        <Separator />

        {isSearchNeeded && (
          <div className="space-y-3 mb-4">
            <Label className="text-sm font-medium">
              Find Customer by Chassis Number
            </Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4  p-4 bg-muted/50 rounded-lg">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <FormInput
                    label="Chassis Number"
                    id="chassisSearch"
                    placeholder="Enter Chassis Number"
                    value={chassisInput}
                    onChange={(e) => setChassisInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" &&
                      (e.preventDefault(), handleChassisSearch())
                    }
                  />
                </div>
                {/* <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="h-10 w-10 shrink-0"
                  onClick={handleChassisSearch}
                  disabled={searchLoading}
                >
                  {searchLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </Button> */}
              </div>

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
            </div>{" "}
          </div>
        )}

        <div className="mb-4">
          <FormSelect
            label="Select Technician"
            id="technicianId"
            value={formData.technicianId}
            onValueChange={(value) =>
              setFormData({ ...formData, technicianId: value as string })
            }
            options={technicianOptions}
            placeholder="Select a technician"
            required
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col space-y-2 md:col-span-2">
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
                      id={`recordServiceType-${value}`}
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

            <FormDatePicker
              label="Service Date"
              id="serviceDate"
              value={
                formData.serviceDate
                  ? new Date(formData.serviceDate)
                  : undefined
              }
              onValueChange={(date) =>
                setFormData({
                  ...formData,
                  serviceDate: date ? format(date, "yyyy-MM-dd") : "",
                })
              }
              placeholder="Select date"
              required
              minDate={new Date(new Date().setHours(0, 0, 0, 0))}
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

            <FormDatePicker
              label="Engine Oil Due Date"
              id="engineOilDueDate"
              value={
                formData.engineOilDueDate
                  ? new Date(formData.engineOilDueDate)
                  : undefined
              }
              onValueChange={(date) =>
                setFormData({
                  ...formData,
                  engineOilDueDate: date ? format(date, "yyyy-MM-dd") : null,
                })
              }
              placeholder="Select due date"
              required
              minDate={new Date(new Date().setHours(0, 0, 0, 0))}
            />

            <FormDatePicker
              label="Transmission Oil Due Date"
              id="transmissionOilDueDate"
              value={
                formData.transmissionOilDueDate
                  ? new Date(formData.transmissionOilDueDate)
                  : undefined
              }
              onValueChange={(date) =>
                setFormData({
                  ...formData,
                  transmissionOilDueDate: date
                    ? format(date, "yyyy-MM-dd")
                    : null,
                })
              }
              placeholder="Select due date"
              required
              minDate={new Date(new Date().setHours(0, 0, 0, 0))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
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
                ? "Saving..."
                : mode === "EDIT"
                  ? "Update Record"
                  : "Record Service"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

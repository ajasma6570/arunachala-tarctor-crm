"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import React, { useState } from "react";
import { User, Truck } from "lucide-react";

import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormInput } from "@/components/custom/Form/form-input";
import { FormSelect } from "@/components/custom/Form/form-select";
import { Separator } from "@/components/ui/separator";
import { FormDatePicker } from "@/components/custom/Form/form-date-picker";
import {
  Customer,
  CreateCustomerPayload,
  UpdateCustomerPayload,
} from "@/types/customer";
import { createCustomer, updateCustomer } from "@/lib/api/customer";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";

interface CreateOrEditProps {
  customer?: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const defaultValues: {
  name: string;
  phone: string;
  email: string;
  address: string;
  chassisNumber: string;
  engineNumber: string;
  model: string;
  branch: string;
  hmr: string;
  warrantyStatus: "IN_WARRANTY" | "OUT_OF_WARRANTY";
  saleDate: string;
} = {
  name: "",
  phone: "",
  email: "",
  address: "",

  chassisNumber: "",
  engineNumber: "",
  model: "",
  branch: "",
  hmr: "",
  warrantyStatus: "IN_WARRANTY",
  saleDate: "",
};

export default function CreateOrEdit({
  customer,
  open,
  onOpenChange,
}: CreateOrEditProps) {
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState(() => {
    if (customer) {
      return {
        name: customer.name,
        phone: customer.phone,
        email: customer.email || "",
        address: customer.address,
        chassisNumber: customer.vehicle.chassisNumber,
        engineNumber: customer.vehicle.engineNumber,
        model: customer.vehicle.model,
        branch: customer.vehicle.branch,
        hmr: customer.vehicle.hmr?.toString() || "",
        warrantyStatus: customer.vehicle.warrantyStatus,
        saleDate: customer.vehicle.saleDate
          ? format(new Date(customer.vehicle.saleDate), "yyyy-MM-dd")
          : "",
      };
    }
    return defaultValues;
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateCustomerPayload) => createCustomer(payload),
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Customer created successfully");
        queryClient.invalidateQueries({ queryKey: ["customers"] });
        onOpenChange(false);
      } else {
        toast.error(result.message);
      }
    },
    onError: () => {
      toast.error("An unexpected error occurred");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateCustomerPayload;
    }) => updateCustomer(id, payload),
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Customer updated successfully");
        queryClient.invalidateQueries({ queryKey: ["customers"] });
        onOpenChange(false);
      } else {
        toast.error(result.message);
      }
    },
    onError: () => {
      toast.error("An unexpected error occurred");
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      phone: formData.phone,
      email: formData.email || undefined,
      address: formData.address,
      vehicle: {
        chassisNumber: formData.chassisNumber,
        engineNumber: formData.engineNumber,
        model: formData.model,
        branch: formData.branch,
        hmr: Number(formData.hmr),
        warrantyStatus: formData.warrantyStatus,
        saleDate: formData.saleDate,
      },
    };

    if (customer) {
      updateMutation.mutate({ id: customer.id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const warrantyOptions = [
    { value: "IN_WARRANTY", label: "In Warranty" },
    { value: "OUT_OF_WARRANTY", label: "Out of Warranty" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-4 max-h-[90vh] overflow-y-auto sm:max-w-4xl!   ">
        <DialogHeader>
          <DialogTitle>
            {customer ? "Edit Customer" : "Add New Customer"}
          </DialogTitle>
          <DialogDescription>
            {customer
              ? "Update customer and vehicle details"
              : "Enter customer and vehicle details"}
          </DialogDescription>

          <form onSubmit={handleSubmit} className="pt-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <User className="w-5 h-5 text-blue-600" />
                <h3 className="font-medium text-gray-900">
                  Customer Information
                </h3>
              </div>
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormInput
                    label="Full Name"
                    id="name"
                    placeholder="Enter customer name"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />

                  <FormInput
                    label="Phone Number"
                    type="tel"
                    id="phone"
                    placeholder="Enter phone number"
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                  />

                  <FormInput
                    label="Email Address"
                    type="email"
                    id="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="address">
                    Address<span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    className="max-h-5"
                    placeholder="Enter full address"
                    id="address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        address: e.target.value,
                      })
                    }
                    rows={2}
                  />
                </div>
              </div>
            </div>

            <Separator className="my-4" />

            <div>
              <div className="flex items-center gap-2 mb-4">
                <Truck className="w-5 h-5 text-green-600" />
                <h3 className="font-medium text-gray-900">
                  Vehicle Information
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormInput
                  label="Chassis Number"
                  type="text"
                  id="chassisNumber"
                  placeholder="JD5425H890123"
                  value={formData.chassisNumber}
                  required
                  onChange={(e) =>
                    setFormData({ ...formData, chassisNumber: e.target.value })
                  }
                />

                <FormInput
                  label="Engine Number"
                  type="text"
                  id="engineNumber"
                  placeholder="ENG123456"
                  value={formData.engineNumber}
                  required
                  onChange={(e) =>
                    setFormData({ ...formData, engineNumber: e.target.value })
                  }
                />

                <FormInput
                  label="Tractor Model"
                  type="text"
                  id="tractorModel"
                  placeholder="John Deere 5425"
                  value={formData.model}
                  required
                  onChange={(e) =>
                    setFormData({ ...formData, model: e.target.value })
                  }
                />

                <FormInput
                  label="Branch"
                  type="text"
                  id="branch"
                  placeholder="Karur, Chennai"
                  value={formData.branch}
                  required
                  onChange={(e) =>
                    setFormData({ ...formData, branch: e.target.value })
                  }
                />

                <FormInput
                  label="HMR (Hour Meter Reading)"
                  type="number"
                  id="hmr"
                  placeholder="1500"
                  value={formData.hmr}
                  required
                  onChange={(e) =>
                    setFormData({ ...formData, hmr: e.target.value })
                  }
                />

                <FormSelect
                  label="Warranty Status"
                  id="warrantyStatus"
                  value={formData.warrantyStatus}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      warrantyStatus: value as
                        | "IN_WARRANTY"
                        | "OUT_OF_WARRANTY",
                    })
                  }
                  options={warrantyOptions}
                  placeholder="Select a warranty status"
                  required
                />

                <FormDatePicker
                  label="Sale Date"
                  id="saleDate"
                  value={
                    formData.saleDate
                      ? new Date(formData.saleDate + "T00:00:00")
                      : undefined
                  }
                  onValueChange={(date) =>
                    setFormData({
                      ...formData,
                      saleDate: date ? format(date, "yyyy-MM-dd") : "",
                    })
                  }
                  placeholder="Select date"
                  required
                />
              </div>
            </div>
            <div className="flex items-center justify-center sm:justify-end gap-3 pt-4">
              <Button type="submit" disabled={isPending}>
                {isPending
                  ? customer
                    ? "Updating..."
                    : "Creating..."
                  : customer
                    ? "Update Customer"
                    : "Create Customer"}
              </Button>
            </div>
          </form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

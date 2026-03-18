"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import React, { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { FormInput } from "@/components/custom/Form/form-input";
import { FormSwitch } from "@/components/custom/Form/form-switch";
import { createTechnician, updateTechnician } from "@/lib/api/technician";
import { Technician } from "@/types/technician";
import { Button } from "@/components/ui/button";

interface CreateOrEditTechnicianProps {
  technician: Technician | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateOrEditTechnician({
  technician,
  open,
  onOpenChange,
}: CreateOrEditTechnicianProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const properties = useMemo(
    () => ({
      name: "",
      phone: "",
      branch: "",
      isActive: true,
    }),
    [],
  );

  const [formData, setFormData] = useState(properties);

  useEffect(() => {
    if (technician && open) {
      setFormData({
        name: technician.name,
        phone: technician.phone,
        branch: technician.branch,
        isActive: technician.isActive,
      });
    } else if (!open) {
      setFormData(properties);
    }
  }, [technician, open, properties]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!formData.name || !formData.phone || !formData.branch) {
      toast.error("Please fill in all required fields");
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        branch: formData.branch,
        isActive: formData.isActive,
      };

      const result = technician
        ? await updateTechnician(technician.id, payload)
        : await createTechnician(payload);

      if (result.success) {
        toast.success(
          `Technician ${technician ? "updated" : "created"} successfully`,
        );
        queryClient.invalidateQueries({ queryKey: ["technicians"] });
        onOpenChange(false);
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-4 max-h-[90vh] overflow-y-auto max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {technician ? "Edit Technician" : "Add New Technician"}
          </DialogTitle>
          <DialogDescription>
            {technician
              ? "Update technician details"
              : "Create a new technician"}
          </DialogDescription>

          <form onSubmit={handleSubmit} className="pt-6 space-y-4">
            <FormInput
              label="Full Name"
              type="text"
              id="name"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Enter full name"
            />

            <FormInput
              label="Phone Number"
              type="text"
              id="phone"
              required
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              placeholder="Enter phone number"
            />

            <FormInput
              label="Branch"
              type="text"
              id="branch"
              required
              value={formData.branch}
              onChange={(e) =>
                setFormData({ ...formData, branch: e.target.value })
              }
              placeholder="Enter branch"
            />

            <FormSwitch
              id="active-technician"
              label="  Active Technician"
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isActive: checked })
              }
            />

            <div className="flex items-center justify-end gap-3 pt-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? technician
                    ? "Updating..."
                    : "Creating..."
                  : technician
                    ? "Update Technician"
                    : "Create Technician"}
              </Button>
            </div>
          </form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

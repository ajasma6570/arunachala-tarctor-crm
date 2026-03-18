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
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { FormInput } from "@/components/custom/Form/form-input";
import { FormSelect } from "@/components/custom/Form/form-select";
import { FormSwitch } from "@/components/custom/Form/form-switch";
import { User, UserRole } from "@/types/user";
import { createUser, updateUser } from "@/lib/api/user";

interface CreateOrEditUserProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateOrEditUser({
  user,
  open,
  onOpenChange,
}: CreateOrEditUserProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const properties = useMemo(
    () => ({
      name: "",
      username: "",
      email: "",
      phone: "",
      password: "",
      role: "STAFF" as string,
      isActive: true,
    }),
    [],
  );

  const [formData, setFormData] = useState(properties);

  useEffect(() => {
    if (user && open) {
      setFormData({
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone || "",
        password: "",
        role: user.role,
        isActive: user.isActive,
      });
    } else if (!open) {
      setFormData(properties);
    }
  }, [user, open, properties]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (
      !formData.name ||
      !formData.username ||
      !formData.email ||
      !formData.phone ||
      !formData.role ||
      (!user && !formData.password)
    ) {
      toast.error("Please fill in all required fields");
      setIsSubmitting(false);
      return;
    }

    try {
      const payload: Partial<User> & { password?: string } = {
        name: formData.name,
        username: formData.username,
        email: formData.email,
        phone: formData.phone || undefined,
        role: formData.role as UserRole,
        isActive: formData.isActive,
      };

      if (!user || formData.password) {
        payload.password = formData.password;
      }

      const result = user
        ? await updateUser(user!.id, payload)
        : await createUser(payload);

      if (result.success) {
        toast.success(
          user ? "User updated successfully" : "User created successfully",
        );
        queryClient.invalidateQueries({ queryKey: ["users"] });
        onOpenChange?.(false);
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
      <DialogContent className="p-4 max-h-[90vh] overflow-y-auto max-w-2xl">
        <DialogHeader>
          <DialogTitle>{user ? "Edit User" : "Add New User"}</DialogTitle>
          <DialogDescription>
            {user
              ? "Update user details and permissions"
              : "Create a new user account"}
          </DialogDescription>

          <form onSubmit={handleSubmit} className="pt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Full Name"
                id="name"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Enter full name"
              />

              <FormInput
                label="Username"
                id="username"
                required
                value={formData.username}
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
                placeholder="Enter username"
              />

              <FormInput
                label="Email Address"
                type="email"
                id="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="Enter email address"
              />

              <FormInput
                label="Phone Number"
                type="tel"
                id="phone"
                required
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder="Enter phone number"
              />

              <FormInput
                label="Password"
                type="password"
                id="password"
                required
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                placeholder={user ? "Enter new password" : "Enter password"}
              />

              <FormSelect
                label="Role"
                id="role"
                value={formData.role}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    role: value as string,
                  })
                }
                options={[
                  { value: "STAFF", label: "Staff" },
                  { value: "ADMIN", label: "Admin" },
                ]}
                placeholder="Select a role"
                required
              />

              <FormSwitch
                id="active-user"
                label="Active User"
                checked={formData.isActive}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isActive: checked })
                }
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? user
                    ? "Updating..."
                    : "Creating..."
                  : user
                    ? "Update User"
                    : "Create User"}
              </Button>
            </div>
          </form>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { deleteUser, getAllUsers } from "@/lib/api/user";
import { createUserColumns } from "@/components/custom/table/user/user-columns";
import { ClientDataTable } from "@/components/custom/table/ClientDataTable";
import CreateOrEditUser from "@/components/custom/modal/user/CreateOrEditUser";
import { User } from "@/types/user";
import { ApiResponse } from "@/types/common";
import { useUserStore } from "@/store/useUserStore";
import { useConfirmStore } from "@/store/useConfirmStore";
import { useCallback } from "react";

interface UsersTabProps {
  initialUserData: ApiResponse<User[]>;
}

export default function UsersTab({ initialUserData }: UsersTabProps) {
  const { modal, openModal, closeModal } = useUserStore();
  const { openConfirm } = useConfirmStore();

  const { data, isLoading, refetch } = useQuery<ApiResponse<User[]>>({
    queryKey: ["users"],
    queryFn: getAllUsers,
    initialData: initialUserData,
    refetchOnWindowFocus: true,
  });

  const onEdit = (user: User) => {
    openModal(user);
  };

  const onDelete = useCallback(
    (user: User) => {
      openConfirm({
        title: "Delete User",
        description: `Are you sure you want to delete ${user.name}? This action cannot be undone.`,
        onConfirm: async () => {
          const result = await deleteUser(user.id);
          if (result.success) {
            toast.success("User deleted successfully");
            refetch();
          } else {
            toast.error("Failed to delete user");
          }
        },
      });
    },
    [openConfirm, refetch],
  );

  const columns = createUserColumns(onEdit, onDelete);

  return (
    <div className="mt-4">
      <ClientDataTable
        title="Users"
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchPlaceholder="Search by name, email, or phone..."
      />

      {modal.open && (
        <CreateOrEditUser
          user={modal.user}
          open={modal.open}
          onOpenChange={(open) => !open && closeModal()}
        />
      )}
    </div>
  );
}

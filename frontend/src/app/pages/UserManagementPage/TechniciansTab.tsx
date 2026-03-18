"use client";

import { useQuery } from "@tanstack/react-query";
import { deleteTechnician, getAllTechnicians } from "@/lib/api/technician";
import { createTechnicianColumns } from "@/components/custom/table/technician/technician-columns";
import { ClientDataTable } from "@/components/custom/table/ClientDataTable";
import CreateOrEditTechnician from "@/components/custom/modal/technician/CreateOrEditTechnician";
import { useTechnicianStore } from "@/store/useTechnicianStore";
import { Technician } from "@/types/technician";
import { ApiResponse } from "@/types/common";
import { useConfirmStore } from "@/store/useConfirmStore";
import toast from "react-hot-toast";
import { useCallback } from "react";

interface TechnicianTabProps {
  initialTechnicianData: ApiResponse<Technician[]>;
}

export default function TechniciansTab({
  initialTechnicianData,
}: TechnicianTabProps) {
  const { modal, openModal, closeModal } = useTechnicianStore();
  const { openConfirm } = useConfirmStore();

  const { data, isLoading, refetch } = useQuery<ApiResponse<Technician[]>>({
    queryKey: ["technicians"],
    queryFn: getAllTechnicians,
    initialData: initialTechnicianData,
    refetchOnWindowFocus: true,
  });

  const onEdit = (technician: Technician) => {
    openModal(technician);
  };

  const onDelete = useCallback(
    (technician: Technician) => {
      openConfirm({
        title: "Delete Technician",
        description: `Are you sure you want to delete technician ${technician.name}? This action cannot be undone.`,
        onConfirm: async () => {
          const result = await deleteTechnician(technician.id);
          if (result.success) {
            toast.success("Technician deleted successfully");
            refetch();
          } else {
            toast.error("Failed to delete technician");
          }
        },
      });
    },
    [openConfirm, refetch],
  );

  const columns = createTechnicianColumns(onEdit, onDelete);

  return (
    <div className="mt-4">
      <ClientDataTable
        title="Technicians"
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        searchPlaceholder="Search by name, email, or phone..."
      />

      {modal.open && (
        <CreateOrEditTechnician
          technician={modal.data}
          open={modal.open}
          onOpenChange={(open) => !open && closeModal()}
        />
      )}
    </div>
  );
}

"use client";

import CreateOrEdit from "@/components/custom/modal/customer/CreateOrEdit";

import { ServiceSchedule } from "@/components/custom/modal/serviceSchedule/ServiceSchedule";
import { createCustomerColumns } from "@/components/custom/table/customer/columns";
import { ServerDataTable } from "@/components/custom/table/ServerDataTable";
import { Button } from "@/components/ui/button";
import { deleteCustomer, getAllCustomers } from "@/lib/api/customer";
import { useCustomerStore } from "@/store/useCustomerStore";
import { useScheduleStore } from "@/store/useScheduleStore";
import { useConfirmStore } from "@/store/useConfirmStore";
import { ApiResponse, PaginatedData } from "@/types/common";
import { Customer } from "@/types/customer";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

export default function Page() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { modal, openModal, closeModal } = useCustomerStore();
  const { openConfirm } = useConfirmStore();

  const { modal: scheduleModal, openModal: openScheduleModal } =
    useScheduleStore();

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery<ApiResponse<PaginatedData<Customer>>>({
    queryKey: ["customers", pagination, search],
    queryFn: () =>
      getAllCustomers(pagination.pageIndex + 1, pagination.pageSize, search),
    refetchOnWindowFocus: true,
  });

  const onEdit = (customer: Customer) => {
    openModal(customer);
  };

  const onDelete = (customer: Customer) => {
    openConfirm({
      title: "Delete Customer",
      description: `Are you sure you want to delete ${customer.name}? This action cannot be undone.`,
      onConfirm: async () => {
        await deleteMutation(customer.id);
      },
    });
  };

  const onView = (customer: Customer) => {
    router.push(`/customers/${customer.id}`);
  };

  const onScheduleService = (customer: Customer) => {
    openScheduleModal("CREATE", null, customer);
  };

  const { mutateAsync: deleteMutation } = useMutation({
    mutationFn: (id: string) => deleteCustomer(id),
    onSuccess: () => {
      toast.success("User deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: (error: Error) => {
      toast.error(error?.message || "Failed to delete user");
    },
  });

  const columns = createCustomerColumns(
    onView,
    onEdit,
    onDelete,
    onScheduleService,
  );

  return (
    <div className="w-full animate-fade-in">
      <div className="mb-8 flex justify-center items-center w-full">
        <div className="w-full">
          <h1 className="text-2xl font-bold text-foreground">Customers</h1>
          <p className="text-muted-foreground mt-1">
            Manage customer information and service schedules
          </p>
        </div>
        <Button onClick={() => openModal()}>Add New Customer</Button>
      </div>
      <div>
        <ServerDataTable
          columns={columns}
          data={data?.data?.data ?? []}
          isLoading={isLoading}
          searchPlaceholder="Search customers by name, chassis number, or contact..."
          title="Customers"
          onPaginationChange={(updater) => {
            setPagination((prev) => {
              const newPagination =
                typeof updater === "function" ? updater(prev) : updater;

              return {
                ...prev,
                pageIndex: newPagination.pageIndex,
                pageSize: newPagination.pageSize,
              };
            });
          }}
          onSearchChange={(s) => {
            setSearch(s);
            setPagination((prev) => ({ ...prev, pageIndex: 0 }));
          }}
          pagination={{
            pageIndex: pagination.pageIndex,
            pageSize: pagination.pageSize,
          }}
          rowCount={data?.data?.pagination?.total ?? 0}
          search={search}
        />
      </div>

      {modal.open && (
        <CreateOrEdit
          key={modal.customer?.id || "new"}
          customer={modal.customer}
          open={modal.open}
          onOpenChange={closeModal}
        />
      )}

      {scheduleModal.open && <ServiceSchedule />}
    </div>
  );
}

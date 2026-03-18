"use client";

import { useCallback, useMemo, useState } from "react";
import { createServiceHistoryColumns } from "@/components/custom/table/service-history/service-columns";
import {
  deleteServiceRecord,
  getAllServiceRecords,
} from "@/lib/api/serviceRecord";
import { ServerDataTable } from "@/components/custom/table/ServerDataTable";
import { useServiceRecordStore } from "@/store/useServiceRecordStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RecordService } from "@/components/custom/modal/recordService/RecordService";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { useConfirmStore } from "@/store/useConfirmStore";
import { ServiceRecord } from "@/types/serviceRecord";

export default function ServiceHistoryPage() {
  const queryClient = useQueryClient();
  const { openModal, modal } = useServiceRecordStore();
  const { openConfirm } = useConfirmStore();

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["serviceRecords", pagination, search, startDate, endDate],
    queryFn: () =>
      getAllServiceRecords(
        pagination.pageIndex + 1,
        pagination.pageSize,
        search,
        startDate || undefined,
        endDate || undefined,
      ),
  });

  const { mutateAsync: deleteMutation } = useMutation({
    mutationFn: (id: string) => deleteServiceRecord(id),
    onSuccess: () => {
      toast.success("Service record deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["serviceRecords"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
    },
    onError: () => {
      toast.error("An unexpected error occurred");
    },
  });

  const handleDelete = useCallback(
    (record: ServiceRecord) => {
      openConfirm({
        title: "Delete Service Record",
        description:
          "Are you sure you want to delete this service record? This action will deactivate the record.",
        onConfirm: async () => {
          await deleteMutation(record.id);
        },
      });
    },
    [openConfirm, deleteMutation],
  );

  const columns = useMemo(
    () =>
      createServiceHistoryColumns(
        (record) => openModal("EDIT", record),
        handleDelete,
      ),
    [openModal, handleDelete],
  );

  return (
    <div className="w-full space-y-6 animate-fade-in">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            Service History
          </h2>
          <p className="text-muted-foreground">
            View and manage all past service records.
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-4 items-end">
        <div className="grid grid-cols-2 gap-2 w-full md:w-80">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground ml-1">
              Start Date
            </label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPagination((p) => ({ ...p, pageIndex: 0 }));
              }}
              className="h-9"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground ml-1">
              End Date
            </label>
            <Input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => {
                const value = e.target.value;
                if (startDate && value && value < startDate) {
                  toast.error("End date cannot be before start date");
                  return;
                }
                setEndDate(value);
                setPagination((p) => ({ ...p, pageIndex: 0 }));
              }}
              className="h-9"
            />
          </div>
        </div>
        <Button
          variant="outline"
          className="ml-2 h-9 px-4"
          onClick={() => {
            setSearch("");
            setStartDate("");
            setEndDate("");
            setPagination((p) => ({ ...p, pageIndex: 0 }));
          }}
          disabled={!search && !startDate && !endDate}
        >
          Clear All
        </Button>
      </div>

      <ServerDataTable
        columns={columns}
        data={data?.data?.data ?? []}
        isLoading={isLoading}
        searchPlaceholder="Search by chassis number or customer..."
        title="Service Records"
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
        pagination={pagination}
        rowCount={data?.data?.pagination?.total ?? 0}
        search={search}
      />

      {modal.open && <RecordService />}
    </div>
  );
}

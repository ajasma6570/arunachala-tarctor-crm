"use client";

import { useState, useCallback } from "react";
import { createTechnicianColumns } from "@/components/custom/table/schedule/columns";
import { useScheduleStore } from "@/store/useScheduleStore";
import { ServiceSchedule } from "@/components/custom/modal/serviceSchedule/ServiceSchedule";
import { Schedule } from "@/types/schedule";
import { deleteSchedule, getAllSchedule } from "@/lib/api/schedule";
import toast from "react-hot-toast";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { ApiResponse } from "@/types/common";
import { Button } from "@/components/ui/button";
import { ViewScheduleModal } from "@/components/custom/modal/serviceSchedule/ViewScheduleModal";
import { ServerDataTable } from "@/components/custom/table/ServerDataTable";
import { FormSelect } from "@/components/custom/Form/form-select";
import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { RecordService } from "@/components/custom/modal/recordService/RecordService";
import { useServiceRecordStore } from "@/store/useServiceRecordStore";
import { useConfirmStore } from "@/store/useConfirmStore";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

export default function Page() {
  const queryClient = useQueryClient();
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [date, setDate] = useState<Date | undefined>(undefined);

  const { data, isLoading } = useQuery<ApiResponse<Schedule[]>>({
    queryKey: ["schedules", pagination, search, status, date],
    queryFn: () =>
      getAllSchedule(
        pagination.pageIndex + 1,
        pagination.pageSize,
        search,
        date ? format(date, "yyyy-MM-dd") : "",
        status === "all" ? "" : status,
      ),
    refetchOnWindowFocus: true,
  });

  const { modal, openModal, openViewModal } = useScheduleStore();
  const { openConfirm } = useConfirmStore();

  const handleEdit = (schedule: Schedule) => {
    openModal("EDIT", schedule);
  };

  const { mutateAsync: deleteMutation } = useMutation({
    mutationFn: (id: string) => deleteSchedule(id),
    onSuccess: () => {
      toast.success("Schedule deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
    },
    onError: (error: Error) => {
      toast.error(error?.message || "An unexpected error occurred");
    },
  });

  const handleDelete = useCallback(
    (schedule: Schedule) => {
      openConfirm({
        title: "Delete Schedule",
        description: `Are you sure you want to delete the schedule for ${schedule.vehicle?.name || "this customer"}?`,
        onConfirm: async () => {
          await deleteMutation(schedule.id);
        },
      });
    },
    [openConfirm, deleteMutation],
  );

  const handleView = (schedule: Schedule) => {
    openViewModal(schedule);
  };

  const setToday = () => {
    setDate(new Date());
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setDate(undefined);
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  const { modal: serviceModal, openModal: openRecordModal } =
    useServiceRecordStore();

  const handleRecord = (schedule: Schedule) => {
    openRecordModal(
      "CREATE",
      null,
      schedule.vehicleId,
      schedule.vehicle?.name,
      schedule.vehicle?.chassisNumber,
      schedule.serviceType,
      schedule.technicianId,
    );
  };

  const columns = createTechnicianColumns(
    handleView,
    handleEdit,
    handleRecord,
    handleDelete,
  );

  return (
    <div className="w-full space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Schedules</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track your service bookings.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="default" onClick={() => openRecordModal("CREATE")}>
            Create Service Record
          </Button>
        </div>
      </div>

      <div className="">
        <div className="flex flex-col md:flex-row gap-4 mb-4 items-end">
          <div className="w-full md:w-48">
            <FormSelect
              label="Status"
              id="status-filter"
              value={status}
              onValueChange={(val) => {
                setStatus(val);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
              options={[
                { label: "All Status", value: "all" },
                { label: "Booked", value: "BOOKED" },
                { label: "Pending", value: "PENDING" },
                { label: "Rejected", value: "REJECTED" },
              ]}
            />
          </div>

          <div className="flex flex-col gap-1.5 w-full md:w-64">
            <label className="text-sm font-medium">Filter by Date</label>
            <div className="flex gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => {
                      setDate(d);
                      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {date && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDate(undefined)}
                  className="shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          <div className="flex gap-4">
            <Button variant="outline" onClick={setToday}>
              Today
            </Button>
            <Button
              variant="outline"
              onClick={clearFilters}
              disabled={!search && status === "all" && !date}
            >
              Clear All
            </Button>
          </div>
        </div>

        <ServerDataTable
          columns={columns}
          data={data?.data ?? []}
          isLoading={isLoading}
          searchPlaceholder="Search by customer name or chassis number..."
          title="Schedules"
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
          rowCount={data?.pagination?.total ?? 0}
          search={search}
        />
      </div>

      {modal.open && <ServiceSchedule />}

      {modal.view && <ViewScheduleModal />}

      {serviceModal.open && <RecordService />}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/custom/Form/form-select";
import { createCallRegisterColumns } from "./call-register-columns";
import { CallRegister, CallRegisterStatus } from "@/types/callRegister";
import { useScheduleStore } from "@/store/useScheduleStore";
import { ServiceSchedule } from "@/components/custom/modal/serviceSchedule/ServiceSchedule";
import { ServerDataTable } from "@/components/custom/table/ServerDataTable";
import { useQuery } from "@tanstack/react-query";
import { ApiResponse, PaginatedData } from "@/types/common";
import { exportToExcel, getAllCallRegisters } from "@/lib/api/callRegister";
import { LogCallModal } from "@/components/custom/modal/callRegister/CallLog";
import { Download, Loader2 } from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { se } from "date-fns/locale";

export default function CallRegisterPage() {
  const { modal, openModal } = useScheduleStore();

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [callStatusFilter, setCallStatusFilter] =
    useState<CallRegisterStatus>("ALL");

  const [logCallOpen, setLogCallOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<CallRegister | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const exportExcel = async () => {
    setIsExporting(true);
    try {
      const res = await exportToExcel(
        filter,
        callStatusFilter,
        search,
        startDate,
        endDate,
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `call-registers-${format(new Date(), "yyyy-MM-dd")}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export Excel file");
    } finally {
      setIsExporting(false);
    }
  };

  const { data, isLoading } = useQuery<
    ApiResponse<PaginatedData<CallRegister>>
  >({
    queryKey: [
      "callRegisters",
      filter,
      callStatusFilter,
      pagination,
      search,
      startDate,
      endDate,
    ],
    queryFn: () =>
      getAllCallRegisters(
        filter,
        callStatusFilter,
        pagination.pageIndex + 1,
        pagination.pageSize,
        search,
        startDate,
        endDate,
      ),
    refetchOnWindowFocus: true,
  });

  const openLogCallModal = (entry: CallRegister) => {
    setSelectedEntry(entry);
    setLogCallOpen(true);
  };

  const columns = createCallRegisterColumns(openLogCallModal);

  return (
    <div className="w-full space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Call Register</h1>
          <p className="text-muted-foreground mt-1">
            Manage call register and follow-ups
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={isExporting}
            onClick={exportExcel}
          >
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Export
          </Button>

          <Button onClick={() => openModal(null)}>Create New Schedule</Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-4 items-end">
        {/* Date Filters */}

        <div className="w-full md:w-64">
          <FormSelect
            label="Filter by Due"
            id="call-filter"
            value={filter}
            onValueChange={(val) => {
              setFilter(val);
              setPagination((prev) => ({ ...prev, pageIndex: 0 }));
            }}
            options={[
              { label: "All Records", value: "ALL" },
              { label: "Overdue", value: "OVER_DUE" },
              { label: "Due in 3 Days", value: "THREE_DAY" },
              { label: "Due in 7 Days", value: "UPCOMING" },
            ]}
          />
        </div>
        <div className="w-full md:w-56">
          <FormSelect
            label="Filter by Call Status"
            id="call-status-filter"
            value={callStatusFilter}
            onValueChange={(val) => {
              setCallStatusFilter(val as CallRegisterStatus);
              setPagination((p) => ({ ...p, pageIndex: 0 }));
            }}
            options={[
              { label: "All Statuses", value: "ALL" },
              { label: "Pending", value: "PENDING" },
              { label: "No Response", value: "NOT_RESPOND" },
              { label: "Called", value: "CALLED" },
            ]}
          />
        </div>

        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto justify-center">
          <div className="space-y-1.5">
            <Label htmlFor="start-date">Filter by Start Date</Label>
            <Input
              id="start-date"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (endDate && e.target.value && endDate < e.target.value) {
                  setEndDate("");
                }
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="end-date">Filter by End Date</Label>
            <Input
              id="end-date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
              disabled={!startDate}
            />
          </div>
          <div className="flex items-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearch("");
                setFilter("ALL");
                setCallStatusFilter("ALL");
                setStartDate("");
                setEndDate("");
                setPagination({ pageIndex: 0, pageSize: 10 });
              }}
              disabled={
                !search &&
                filter === "ALL" &&
                callStatusFilter === "ALL" &&
                !startDate &&
                !endDate
              }
            >
              Clear All
            </Button>
          </div>
        </div>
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

      {modal.open && <ServiceSchedule />}

      <LogCallModal
        key={selectedEntry?.id || "new"}
        open={logCallOpen}
        entry={selectedEntry}
        onClose={() => {
          setLogCallOpen(false);
          setSelectedEntry(null);
        }}
      />
    </div>
  );
}

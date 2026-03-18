"use client";

import { Button } from "@/components/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteCustomer, getCustomerById } from "@/lib/api/customer";
import { Customer } from "@/types/customer";
import {
  getWarrantyStatus,
  getStatusBadge,
  getServiceStatus,
} from "@/utils/common";
import toast from "react-hot-toast";
import { ServiceSchedule } from "@/components/custom/modal/serviceSchedule/ServiceSchedule";
import { RecordService } from "@/components/custom/modal/recordService/RecordService";
import { useScheduleStore } from "@/store/useScheduleStore";
import { useServiceRecordStore } from "@/store/useServiceRecordStore";
import { useConfirmStore } from "@/store/useConfirmStore";
import { deleteServiceRecord } from "@/lib/api/serviceRecord";
import {
  ArrowLeft,
  Phone,
  Mail,
  Calendar,
  Wrench,
  FileText,
  Building2,
  Trash,
} from "lucide-react";
import { notFound, useParams, useRouter } from "next/navigation";
import {
  format,
  isWithinInterval,
  startOfDay,
  endOfDay,
  differenceInDays,
} from "date-fns";
import { useState, useMemo, useCallback } from "react";
import { FormDatePicker } from "@/components/custom/Form/form-date-picker";
import { getServiceRecordsByVehicleId } from "@/lib/api/serviceRecord";
import { ClientDataTable } from "@/components/custom/table/ClientDataTable";
import { createServiceHistoryColumns } from "@/components/custom/table/service-history/service-columns";
import LoadingSpinner from "@/components/custom/LoadingSpinner";
import { ServiceRecord } from "@/types/serviceRecord";

export default function Page() {
  const params = useParams();
  const slug = params?.slug as string;
  const router = useRouter();

  const queryClient = useQueryClient();
  const { openConfirm } = useConfirmStore();
  const { modal: scheduleModal, openModal: openScheduleModal } =
    useScheduleStore();

  const [dateFilter, setDateFilter] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: undefined,
    to: undefined,
  });

  const { modal: serviceModal, openModal: openServiceModal } =
    useServiceRecordStore();

  const {
    data: customer,
    isLoading,
    isError,
  } = useQuery<Customer | null>({
    queryKey: ["customer", slug],
    queryFn: async () => {
      if (!slug) throw new Error("Missing slug");
      const response = await getCustomerById(slug);
      if (!response.success) throw new Error(response.message);
      return response.data;
    },
    enabled: !!slug,
  });

  const { data: serviceHistory, isLoading: isServiceHistoryLoading } = useQuery(
    {
      queryKey: ["serviceRecords", customer?.vehicle.id],
      queryFn: () => getServiceRecordsByVehicleId(customer?.vehicle.id || ""),
      refetchOnWindowFocus: true,
      enabled: !!customer?.vehicle.id,
    },
  );

  const lastService = serviceHistory?.data?.reduce(
    (latest, current) => {
      if (!latest) return current;
      return new Date(current.serviceDate) > new Date(latest.serviceDate)
        ? current
        : latest;
    },
    null as ServiceRecord | null,
  );

  const daysSinceService = lastService
    ? differenceInDays(new Date(), new Date(lastService.serviceDate))
    : null;

  const { mutateAsync: deleteServiceMutation } = useMutation({
    mutationFn: (id: string) => deleteServiceRecord(id),
    onSuccess: () => {
      toast.success("Service record deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["serviceRecords"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
    },
    onError: () => {
      toast.error("Failed to delete service record");
    },
  });

  const onEditService = useCallback(
    (record: ServiceRecord) => {
      openServiceModal("EDIT", record);
    },
    [openServiceModal],
  );

  const onDeleteService = useCallback(
    (record: ServiceRecord) => {
      openConfirm({
        title: "Delete Service Record",
        description:
          "Are you sure you want to delete this service record? This action will deactivate the record.",
        onConfirm: async () => {
          await deleteServiceMutation(record.id);
        },
      });
    },
    [openConfirm, deleteServiceMutation],
  );

  const serviceInfo = customer?.vehicle?.serviceInfo;
  const serviceHistoryColumns = useMemo(
    () => createServiceHistoryColumns(onEditService, onDeleteService),
    [onEditService, onDeleteService],
  );

  const { mutate: deleteMutation, isPending: isDeleting } = useMutation({
    mutationFn: (id: string) => deleteCustomer(id),
    onSuccess: () => {
      toast.success("Customer deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      router.push("/customers");
    },
    onError: (error: Error) => {
      toast.error(error?.message || "Failed to delete customer");
    },
  });

  const handleDelete = () => {
    if (customer) {
      openConfirm({
        title: "Delete Customer",
        description: `Are you sure you want to delete ${customer.name}? This action cannot be undone.`,
        onConfirm: async () => {
          await deleteMutation(customer.id);
        },
      });
    }
  };

  if (isLoading) {
    return <LoadingSpinner height="min-h-screen" />;
  }

  if (isError) {
    notFound();
  }

  if (!customer) {
    notFound();
  }

  const filteredServiceHistory =
    serviceHistory?.data?.filter((record) => {
      if (!dateFilter.from && !dateFilter.to) return true;

      const serviceDate = new Date(record.serviceDate);

      const from = dateFilter.from ? startOfDay(dateFilter.from) : undefined;
      const to = dateFilter.to ? endOfDay(dateFilter.to) : undefined;

      if (from && to) {
        return isWithinInterval(serviceDate, { start: from, end: to });
      }

      if (from) {
        return serviceDate >= from;
      }

      if (to) {
        return serviceDate <= to;
      }

      return true;
    }) || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => router.back()}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-gray-900 mb-1 text-2xl font-bold">
            {customer.name}
          </h1>
          <p className="text-sm text-gray-600">
            Customer Details & Tractor Information
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="default"
            className="flex-1 sm:flex-none"
            onClick={() => {
              if (customer) {
                openScheduleModal("CREATE", null, customer);
              }
            }}
          >
            <Calendar className="w-4 h-4" />
            Schedule Service
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash className="w-4 h-4" />
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Phone className="w-5 h-5 text-[#367C2B]" />
            <h2 className="text-gray-900">Contact Information</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Phone Number
              </label>
              <div className="flex items-center gap-2 text-gray-900">
                <Phone className="w-4 h-4 text-gray-400" />
                <span>{customer.phone}</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Email Address
              </label>
              <div className="flex items-center gap-2 text-gray-900">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{customer.email}</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Address
              </label>
              <div className="flex items-center gap-2 text-gray-900">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{customer.address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tractor Information */}
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Wrench className="w-5 h-5 text-[#367C2B]" />
            <h2 className="text-gray-900">Tractor Information</h2>
          </div>
          <div className="space-y-4 grid grid-cols-2">
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Chassis Number
              </label>
              <p>{customer.vehicle.chassisNumber}</p>
            </div>
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Engine Number
              </label>
              <p>{customer.vehicle.engineNumber}</p>
            </div>
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Tractor Model
              </label>
              <p>{customer.vehicle.model}</p>
            </div>
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Warranty Status
              </label>
              <p>{getWarrantyStatus(customer.vehicle.warrantyStatus)}</p>
            </div>
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Purchase Date
              </label>
              <div className="flex items-center gap-2 text-gray-900">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>
                  {new Date(customer.vehicle.saleDate).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    },
                  )}
                </span>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Branch
              </label>
              <p>{customer.vehicle.branch}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-[#367C2B]" />
            <h2 className="text-gray-900">Service Status</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-2">
                Engine Oil Status
              </label>
              {serviceInfo ? (
                <div className="space-y-1 flex  items-center gap-2">
                  {getStatusBadge(
                    getServiceStatus(serviceInfo.engineOilDueDate || ""),
                  )}
                </div>
              ) : (
                getStatusBadge("unknown")
              )}
            </div>

            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Transmission oil Status
              </label>
              {serviceInfo ? (
                <div className="space-y-1 flex  items-center gap-2">
                  {getStatusBadge(
                    getServiceStatus(serviceInfo.transmissionOilDueDate || ""),
                  )}
                </div>
              ) : (
                getStatusBadge("unknown")
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Service Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-[#367C2B]" />
            <h2 className="text-gray-900">Last Service</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Service Date
              </label>
              <p className="text-gray-900 text-lg font-medium">
                {lastService
                  ? format(new Date(lastService.serviceDate), "dd-MM-yyyy")
                  : "N/A"}
              </p>
            </div>
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Days Since Service
              </label>
              <p className="text-gray-700">
                {daysSinceService !== null ? `${daysSinceService} days` : "N/A"}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-[#367C2B]" />
            <h2 className="text-gray-900">Next Service Due</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Engine oil
              </label>
              <p>
                {serviceInfo
                  ? format(new Date(serviceInfo.engineOilDueDate), "dd-MM-yyyy")
                  : "N/A"}
              </p>
            </div>
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-wider block mb-1">
                Transmission Oil
              </label>
              <p>
                {serviceInfo
                  ? format(
                      new Date(serviceInfo.transmissionOilDueDate),
                      "dd-MM-yyyy",
                    )
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 border-none!">
            Service History
          </h2>
          <p className="text-sm text-gray-500">
            Detailed record of all past services for this vehicle
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <FormDatePicker
            label="From"
            id="from-date"
            value={dateFilter.from}
            onValueChange={(date) =>
              setDateFilter((prev) => ({ ...prev, from: date }))
            }
            placeholder="Start Date"
            className="w-44"
          />
          <FormDatePicker
            label="To"
            id="to-date"
            value={dateFilter.to}
            onValueChange={(date) =>
              setDateFilter((prev) => ({ ...prev, to: date }))
            }
            placeholder="End Date"
            className="w-44"
          />
          {(dateFilter.from || dateFilter.to) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDateFilter({ from: undefined, to: undefined })}
              className="mt-6 text-gray-500 hover:text-gray-700"
            >
              Clear
            </Button>
          )}
        </div>
      </div>
      <ClientDataTable
        title="Service History"
        columns={serviceHistoryColumns}
        data={filteredServiceHistory}
        isLoading={isServiceHistoryLoading}
        searchPlaceholder="Search by name, email, or phone..."
      />

      {serviceModal.open && <RecordService />}

      {scheduleModal.open && <ServiceSchedule />}
    </div>
  );
}

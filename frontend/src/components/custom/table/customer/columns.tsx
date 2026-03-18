import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar, Eye, Pencil, Trash } from "lucide-react";
import { StatusBadge } from "@/components/custom/Badge";
import { Customer } from "@/types/customer";
import { getStatusBadge, getServiceStatus } from "@/utils/common";

export function createCustomerColumns(
  onView: (customer: Customer) => void,
  onEdit: (customer: Customer) => void,
  onDelete: (customer: Customer) => void,
  onScheduleService: (customer: Customer) => void,
): ColumnDef<Customer>[] {
  return [
    {
      accessorKey: "name",
      header: "Customer Name",
    },
    {
      accessorKey: "vehicle.chassisNumber",
      header: "Chassis Number",
    },
    {
      accessorKey: "phone",
      header: "Phone",
    },
    {
      accessorKey: "vehicle.model",
      header: "Model",
    },
    {
      accessorKey: "vehicle.warrantyStatus",
      header: "Warranty Status",
      cell: ({ row }) => {
        const status = row.original.vehicle.warrantyStatus;

        return status === "IN_WARRANTY" ? (
          <StatusBadge color="green" value="In Warranty" />
        ) : (
          <StatusBadge color="default" value="Out of Warranty" />
        );
      },
    },
    {
      header: "Engine Oil",
      cell: ({ row }) => {
        const serviceInfo = row.original.vehicle?.serviceInfo;

        if (!serviceInfo) {
          return getStatusBadge("unknown");
        }

        const status = getServiceStatus(serviceInfo.engineOilDueDate);
        return (
          <div className="space-y-1">
            {getStatusBadge(status)}
            {serviceInfo.engineOilDueDate && (
              <p className="text-sm font-medium">
                Next:{" "}
                {format(new Date(serviceInfo.engineOilDueDate), "dd-MM-yyyy")}
              </p>
            )}
          </div>
        );
      },
    },
    {
      header: "Transmission",
      cell: ({ row }) => {
        const serviceInfo = row.original.vehicle?.serviceInfo;

        if (!serviceInfo) {
          return getStatusBadge("unknown");
        }
        const status = getServiceStatus(serviceInfo.transmissionOilDueDate);
        return (
          <div className="space-y-1">
            {getStatusBadge(status)}
            {serviceInfo.transmissionOilDueDate && (
              <p className="text-sm font-medium">
                Next:{" "}
                {format(
                  new Date(serviceInfo.transmissionOilDueDate),
                  "dd-MM-yyyy",
                )}
              </p>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const customer = row.original;

        return (
          <>
            <div className="space-x-2">
              <Button
                variant="ghost"
                onClick={() => onView(customer)}
                className="cursor-pointer"
              >
                {" "}
                <Eye className="text-primary" />
              </Button>

              <Button
                variant="ghost"
                onClick={() => onEdit(customer)}
                className="cursor-pointer"
              >
                {" "}
                <Pencil className="text-blue-800" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => onScheduleService(customer)}
                className="cursor-pointer"
              >
                {" "}
                <Calendar className="text-emerald-600" />
              </Button>

              <Button
                variant="ghost"
                onClick={() => onDelete(customer)}
                className="cursor-pointer"
              >
                {" "}
                <Trash className="text-destructive" />
              </Button>
            </div>
          </>
        );
      },
    },
  ];
}

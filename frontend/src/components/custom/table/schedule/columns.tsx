import { Schedule } from "@/types/schedule";
import { ColumnDef } from "@tanstack/react-table";
import { StatusBadge } from "../../Badge";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash, CircleCheckBig } from "lucide-react";
import { getWarrantyStatus } from "@/utils/common";

export function createTechnicianColumns(
  onView: (schedule: Schedule) => void,
  onEdit: (schedule: Schedule) => void,
  onRecord: (schedule: Schedule) => void,
  onDelete: (schedule: Schedule) => void,
): ColumnDef<Schedule>[] {
  return [
    {
      accessorKey: "vehicle.name",
      header: "Customer Name",
    },
    {
      accessorKey: "vehicle.chassisNumber",
      header: "Chassis Number",
    },
    {
      accessorKey: "vehicle.model",
      header: "Model",
    },
    {
      accessorKey: "technicianName",
      header: "Technician Name",
    },
    {
      accessorKey: "serviceType",
      header: "Service Type",
      cell: ({ row }) => {
        const types = row.getValue("serviceType") as string[];
        return (
          <div className="flex flex-wrap gap-1">
            {types.map((type) => (
              <StatusBadge
                key={type}
                color="blue"
                value={type.replace("_", " ")}
                className="capitalize"
              />
            ))}
          </div>
        );
      },
    },
    {
      accessorKey: "vehicle.warrantyStatus",
      header: "Warranty Status",
      cell: ({ row }) =>
        getWarrantyStatus(row.original.vehicle?.warrantyStatus as string),
    },
    {
      accessorKey: "status",
      header: "Booking Status",
      cell: ({ row }) => {
        const status = row.original.status;
        return status === "BOOKED" ? (
          <StatusBadge color="green" value="Booked" />
        ) : status === "PENDING" ? (
          <StatusBadge color="yellow" value="Pending" />
        ) : status === "REJECTED" ? (
          <StatusBadge color="red" value="Rejected" />
        ) : (
          <StatusBadge color="default" value="Cancelled" />
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const schedule = row.original;

        return (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onView(schedule)}
              className="mr-1"
            >
              <Eye className="h-4 w-4 text-primary" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(schedule)}
              className="mr-1"
            >
              <Pencil className="h-4 w-4 text-blue-800" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRecord(schedule)}
              className="mr-1"
              title="Record Service"
            >
              <CircleCheckBig className="h-4 w-4 text-primary" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(schedule)}
            >
              <Trash className="h-4 w-4 text-red-600" />
            </Button>
          </div>
        );
      },
    },
  ];
}

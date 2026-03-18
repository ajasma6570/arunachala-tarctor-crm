import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { StatusBadge } from "../../Badge";
import { ServiceRecord } from "@/types/serviceRecord";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2 } from "lucide-react";

export function createServiceHistoryColumns(
  onEdit: (record: ServiceRecord) => void,
  onDelete: (record: ServiceRecord) => void,
): ColumnDef<ServiceRecord>[] {
  return [
    {
      accessorKey: "createdAt",
      header: "Date & time",
      cell: ({ row }) =>
        row.original.createdAt ? (
          <div className="flex flex-col leading-tight justify-center">
            <span>
              {format(new Date(row.original.createdAt), "dd-MM-yyyy")}
            </span>
            <span>{format(new Date(row.original.createdAt), "h:mm a")}</span>
          </div>
        ) : (
          "—"
        ),
    },
    {
      accessorKey: "vehicle.customer.name",
      header: "Customer",
      cell: ({ row }) => (
        <div className="font-medium">
          {row.original.vehicle?.customer?.name || "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "type",
      header: "Service Type",
      cell: ({ row }) => {
        const types = row.getValue("type") as string[];
        return (
          <div className="flex flex-wrap gap-1">
            {types.map((type) => (
              <StatusBadge
                key={type}
                color="blue"
                value={type.replace("_", " ")}
                className="capitalize text-[10px] px-1.5 py-0"
              />
            ))}
          </div>
        );
      },
    },
    {
      accessorKey: "technician.name",
      header: "Technician",
    },
    {
      accessorKey: "hmr",
      header: "HMR (hrs)",
    },
    {
      accessorKey: "note",
      header: "Notes",
      cell: ({ row }) => (
        <div className="max-w-[200px] truncate" title={row.getValue("note")}>
          {row.getValue("note") || "-"}
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            onClick={() => onEdit(row.original)}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => onDelete(row.original)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];
}

import { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Technician } from "@/types/technician";

export function createTechnicianColumns(
  onEdit: (technician: Technician) => void,
  onDelete: (technician: Technician) => void,
): ColumnDef<Technician>[] {
  return [
    {
      accessorKey: "name",
      header: "Full Name",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Phone Number",
    },
    {
      accessorKey: "branch",
      header: "Branch",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("branch")}</div>
      ),
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => {
        const isActive = row.getValue("isActive") as boolean;
        return (
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              isActive
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {isActive ? "Active" : "Inactive"}
          </span>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const technician = row.original;

        return (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(technician)}
              className="mr-2"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(technician)}
              className="mr-2"
            >
              <Trash className="h-4 w-4 text-red-600" />
            </Button>
          </>
        );
      },
    },
  ];
}

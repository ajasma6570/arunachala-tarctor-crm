import { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { User } from "@/types/user";

function getRoleBadge(role: User["role"]) {
  switch (role) {
    case "ADMIN":
      return "bg-purple-100 text-purple-700";
    case "STAFF":
      return "bg-blue-100 text-blue-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getRoleLabel(role: User["role"]) {
  switch (role) {
    case "ADMIN":
      return "Admin";
    case "STAFF":
      return "Staff";
    default:
      return role;
  }
}

export function createUserColumns(
  onEdit: (user: User) => void,
  onDelete: (user: User) => void,
): ColumnDef<User>[] {
  return [
    {
      accessorKey: "name",
      header: "Full Name",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "username",
      header: "Username",
      cell: ({ row }) => (
        <div className="font-mono text-sm">{row.getValue("username")}</div>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "phone",
      header: "Phone Number",
      cell: ({ row }) => row.getValue("phone") || "-",
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => {
        const role = row.getValue("role") as User["role"];
        return (
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${getRoleBadge(
              role,
            )}`}
          >
            {getRoleLabel(role)}
          </span>
        );
      },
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
        const user = row.original;

        return (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(user)}
              className="mr-2"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(user)}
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

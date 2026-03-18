"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";
import { CallRegister } from "@/types/callRegister";
import {
  getCallStatusBadge,
  getServiceStatus,
  getStatusBadge,
} from "@/utils/common";
import { format } from "date-fns";
import toast from "react-hot-toast";

export const createCallRegisterColumns = (
  onLogCall: (entry: CallRegister) => void,
): ColumnDef<CallRegister>[] => [
  {
    accessorKey: "vehicle.customer.name",
    header: "Customer Name",
  },
  {
    accessorKey: "vehicle.customer.phone",
    header: "Phone",
  },
  {
    accessorKey: "vehicle.chassisNumber",
    header: "Chassis No.",
  },
  {
    accessorKey: "vehicle.model",
    header: "Model",
  },
  {
    accessorKey: "engineOilDueDate",
    header: "Engine Oil Due",
    cell: ({ row }) => {
      const date = row.original.engineOilDueDate;

      if (!date) {
        return getStatusBadge("unknown");
      }
      const status = getServiceStatus(date);
      return (
        <div className="space-y-1">
          {getStatusBadge(status)}
          {date && (
            <p className="text-sm font-medium">
              Next: {format(new Date(date), "dd-MM-yyyy")}
            </p>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "transmissionOilDueDate",
    header: "Transmission Oil Due",
    cell: ({ row }) => {
      const date = row.original.transmissionOilDueDate;

      if (!date) {
        return getStatusBadge("unknown");
      }
      const status = getServiceStatus(date);
      return (
        <div className="space-y-1">
          {getStatusBadge(status)}
          {date && (
            <p className="text-sm font-medium">
              Next: {format(new Date(date), "dd-MM-yyyy")}
            </p>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Call Status",
    cell: ({ row }) => getCallStatusBadge(row.original.status),
  },

  {
    accessorKey: "calledAt",
    header: "Last Call",
    cell: ({ row }) =>
      row.original.calledAt ? (
        <div className="flex flex-col leading-tight justify-center">
          <span>{format(new Date(row.original.calledAt), "dd-MM-yyyy")}</span>
          <span>{format(new Date(row.original.calledAt), "h:mm a")}</span>
        </div>
      ) : (
        "—"
      ),
  },
  {
    accessorKey: "followUpDate",
    header: "Follow-up",
    cell: ({ row }) =>
      row.original.followUpDate
        ? format(new Date(row.original.followUpDate), "dd-MM-yyyy")
        : "—",
  },
  {
    accessorKey: "note",
    header: "Notes",
    cell: ({ row }) => {
      const note: string = row.getValue("note") || "";

      const shortText = note.length > 15 ? note.slice(0, 15) + "..." : note;

      return <span title={note}>{shortText}</span>;
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const isCalled = row.original.status === "CALLED";

      return (
        <div className="flex gap-2">
          <Button
            variant="default"
            size="sm"
            title={isCalled ? "Already called" : "Log Call"}
            className={isCalled ? "opacity-50 cursor-not-allowed" : ""}
            onClick={() => {
              if (isCalled) {
                toast.success("Already called");
              } else {
                onLogCall(row.original);
              }
            }}
          >
            <Phone className="h-4 w-4" />
            Call
          </Button>
        </div>
      );
    },
  },
];

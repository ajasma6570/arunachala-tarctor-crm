import { StatusBadge } from "@/components/custom/Badge";
import { differenceInDays, isPast } from "date-fns";

export function getStatusBadge(status: string) {
  switch (status) {
    case "expired":
      return (
        <StatusBadge color="red" value="Expired" title="Service expired" />
      );

    case "expire_3_days":
      return (
        <StatusBadge color="yellow" value="3 Days" title="Due in 3 days" />
      );

    case "expire_7_days":
      return <StatusBadge color="blue" value="7 Days" title="Due in 7 days" />;
    case "up_to_date":
      return (
        <StatusBadge
          color="green"
          value="Up to Date"
          title="Service up to date"
        />
      );
    default:
      return (
        <StatusBadge
          color="default"
          value="unknown"
          title="No service status "
        />
      );
  }
}

export function getWarrantyStatus(status: string) {
  switch (status) {
    case "IN_WARRANTY":
      return <StatusBadge color="green" value="In Warranty" />;

    case "OUT_OF_WARRANTY":
      return <StatusBadge color="default" value="Out of Warranty" />;

    default:
      return <StatusBadge color="default" value="Unknown" />;
  }
}
export function getServiceStatus(dueDate: string) {
  if (!dueDate) return "unknown";
  const date = new Date(dueDate);
  if (isPast(date)) return "expired";

  const daysUntil = differenceInDays(date, new Date());
  if (daysUntil <= 3) return "expire_3_days";
  if (daysUntil <= 7) return "expire_7_days";

  return "up_to_date";
}

export function getCallStatusBadge(status: string) {
  switch (status) {
    case "PENDING":
      return <StatusBadge color="yellow" value="Pending" />;

    case "NOT_RESPOND":
      return <StatusBadge color="red" value="No Response" />;

    case "CALLED":
      return <StatusBadge color="green" value="Called" />;

    default:
      return <StatusBadge color="default" value="Unknown" />;
  }
}

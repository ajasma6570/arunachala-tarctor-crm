export function formatScheduleTime(time?: string | Date | null): string {
    if (!time) return "-";

    const d = new Date(time);
    if (isNaN(d.getTime())) return "-";

    const hh = d.getUTCHours();
    const mm = d.getUTCMinutes();

    const ampm = hh >= 12 ? "PM" : "AM";
    const h12 = hh % 12 || 12;

    return `${String(h12).padStart(2, "0")}:${String(mm).padStart(2, "0")} ${ampm}`;
}
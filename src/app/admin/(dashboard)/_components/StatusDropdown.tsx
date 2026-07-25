import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

export const STATUS_MAP: Record<string, { label: string; dot: string }> = {
  PENDING: { label: "Pending", dot: "bg-yellow-400" },
  CONFIRMED: { label: "Confirmed", dot: "bg-sky-400" },
  IN_PROGRESS: { label: "In Progress", dot: "bg-violet-400" },
  COMPLETED: { label: "Completed", dot: "bg-emerald-400" },
  CANCELLED: { label: "Cancelled", dot: "bg-rose-400" },
};
export const ORDER_STATUSES = ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
export const BOOKING_STATUSES = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"];
export const CUSTOM_STATUSES = ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

export default function StatusDropdown({ value, statuses, disabled, onChange }: { value: string; statuses: string[]; disabled?: boolean; onChange: (v: string) => void }) {
  const s = STATUS_MAP[value];
  return (
    <div className="relative inline-flex items-center gap-2">
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", s?.dot ?? "bg-muted")} />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="appearance-none bg-transparent pr-4 text-[11px] uppercase tracking-[0.18em] text-foreground/70 outline-none cursor-pointer hover:text-accent transition-colors disabled:opacity-40"
      >
        {statuses.map((s) => (
          <option key={s} value={s} className="bg-surface text-foreground">{STATUS_MAP[s]?.label ?? s}</option>
        ))}
      </select>
      <ChevronRight size={10} className="absolute right-0 top-1/2 -translate-y-1/2 rotate-90 text-muted pointer-events-none" />
    </div>
  );
}

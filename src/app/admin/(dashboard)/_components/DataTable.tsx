import { ShoppingBag, Calendar, Gem, FileDown } from "lucide-react";
import { cn, formatPrice, formatDate, maskEmail } from "@/lib/utils";
import StatusDropdown from "./StatusDropdown";

function TH({ children, align }: { children: React.ReactNode; align?: "left" | "right" | "center" }) {
  return <th className={cn("px-4 py-3.5 text-[10px] font-normal uppercase tracking-[0.28em] text-muted", align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left")}>{children}</th>;
}
function TD({ children, align, className }: { children: React.ReactNode; align?: "left" | "right" | "center"; className?: string }) {
  return <td className={cn("px-4 py-3.5", align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left", className)}>{children}</td>;
}

export default function DataTable({ data, tab, statuses, updating, onStatusChange, onTracking }: {
  data: Record<string, unknown>[]; tab: string; statuses: string[]; updating: string | null;
  onStatusChange: (id: string, status: string) => void; onTracking: (id: string) => void;
}) {
  if (data.length === 0) {
    const Icon = tab === "orders" ? ShoppingBag : tab === "bookings" ? Calendar : Gem;
    return (
      <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border/40">
        <Icon size={32} className="text-muted/40" />
        <p className="mt-3 text-sm text-muted">No {tab} found</p>
      </div>
    );
  }

  const total = data.length;
  const pending = data.filter((d) => (d as { status: string }).status === "PENDING").length;
  const completed = data.filter((d) => (d as { status: string }).status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        {[
          { label: "Total", value: total },
          { label: "Pending", value: pending },
          { label: "Completed", value: completed },
        ].map((s) => (
          <div key={s.label} className="border border-border/40 bg-surface/15 px-5 py-3.5 flex-1">
            <p className="text-[10px] uppercase tracking-[0.28em] text-muted">{s.label}</p>
            <p className="text-2xl font-serif text-foreground mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto border border-border/40 bg-surface/10">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/40 bg-surface/20">
              <TH>ID</TH><TH>Customer</TH><TH>Date</TH>
              {tab === "orders" && <TH align="right">Total</TH>}
              {tab === "bookings" && <TH>Type</TH>}
              {tab === "custom" && <TH>Title</TH>}
              {tab === "orders" && <TH>Tracking</TH>}
              <TH align="center">Status</TH>
              {tab === "orders" && <TH align="center">PDF</TH>}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => {
              const r = row as Record<string, unknown>;
              const user = r.user as Record<string, unknown> | undefined;
              return (
                <tr key={i} className="border-b border-border/30 transition-colors hover:bg-surface/30">
                  <TD><span className="font-mono text-muted text-[10px]">#{(r.id as string)?.slice(0, 8).toUpperCase()}</span></TD>
                  <TD>
                    <span className="text-sm text-foreground/80">{(user?.name as string) ?? "—"}</span>
                    <span className="block text-[10px] text-muted">{maskEmail((user?.email as string) ?? "—")}</span>
                  </TD>
                  <TD><span className="text-xs text-foreground/60">{formatDate(r.createdAt as string)}</span></TD>
                  {tab === "orders" && <TD align="right"><span className="text-sm font-serif text-foreground">{formatPrice(r.total as number)}</span></TD>}
                  {tab === "bookings" && <TD><span className="text-xs text-foreground/70 uppercase tracking-[0.18em]">{r.type as string}</span></TD>}
                  {tab === "custom" && <TD className="max-w-[200px] truncate"><span className="text-sm text-foreground/80">{r.title as string}</span></TD>}
                  {tab === "orders" && (
                    <TD>
                      {(r as { trackingNumber?: string }).trackingNumber ? (
                        <span className="font-mono text-[10px] text-muted">{(r as { trackingNumber: string }).trackingNumber}</span>
                      ) : (
                        <button onClick={() => onTracking(r.id as string)} className="text-[10px] uppercase tracking-[0.22em] text-foreground/50 hover:text-accent transition-colors">Add</button>
                      )}
                    </TD>
                  )}
                  <TD align="center">
                    <StatusDropdown
                      value={r.status as string}
                      statuses={statuses}
                      disabled={updating === (r.id as string)}
                      onChange={(v) => onStatusChange(r.id as string, v)}
                    />
                  </TD>
                  {tab === "orders" && (
                    <TD align="center">
                      <a href={`/api/admin/orders/pdf?id=${r.id}`} target="_blank" rel="noopener" className="inline-flex items-center text-[11px] uppercase tracking-[0.22em] text-foreground/50 hover:text-accent transition-colors" title="Download invoice">
                        <FileDown size={13} />
                      </a>
                    </TD>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

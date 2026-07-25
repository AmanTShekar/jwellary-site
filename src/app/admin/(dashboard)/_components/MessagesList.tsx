import { Mail, Trash2 } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

interface ContactMsg { id: string; name: string; email: string; subject: string | null; message: string; read: boolean; createdAt: string; }

export default function MessagesList({ messages, onView, onDelete }: {
  messages: ContactMsg[]; onView: (m: ContactMsg) => void; onDelete: (id: string) => void;
}) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border/40">
        <Mail size={32} className="text-muted/40" />
        <p className="mt-3 text-sm text-muted">No messages yet</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border/30 border border-border/40 bg-surface/10">
      {messages.map((m) => (
        <div
          key={m.id}
          className={cn(
            "flex items-center justify-between px-5 py-4 transition-colors hover:bg-surface/30 cursor-pointer",
            !m.read && "bg-accent/[0.03]"
          )}
          onClick={() => onView(m)}
        >
          <div className="flex items-center gap-4 min-w-0 flex-1">
            {!m.read && <span className="h-2 w-2 rounded-full bg-accent shrink-0" />}
            {m.read && <span className="h-2 w-2 shrink-0" />}
            <div className="min-w-0 flex-1">
              <p className={cn("text-sm truncate", !m.read ? "text-foreground font-medium" : "text-foreground/70")}>{m.name}</p>
              <p className="text-[10px] text-muted truncate mt-0.5">{m.subject ?? "(no subject)"}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 shrink-0 ml-4">
            <span className="text-[10px] text-muted">{formatDate(m.createdAt)}</span>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(m.id); }}
              className="p-1 text-rose-400/40 hover:text-rose-400 transition-colors"
              title="Delete"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

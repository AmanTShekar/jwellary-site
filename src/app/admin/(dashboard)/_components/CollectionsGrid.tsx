import { LayoutDashboard, Plus, Pencil, Trash2 } from "lucide-react";

interface Collection { id: string; name: string; slug: string; description: string | null; image: string | null; _count: { products: number }; createdAt: string; }

export default function CollectionsGrid({ collections, onEdit, onDelete, onAdd }: {
  collections: Collection[]; onEdit: (c: Collection) => void; onDelete: (id: string) => void; onAdd: () => void;
}) {
  if (collections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border/40">
        <LayoutDashboard size={32} className="text-muted/40" />
        <p className="mt-3 text-sm text-muted">No collections yet</p>
        <button onClick={onAdd} className="mt-5 border border-accent px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-accent hover:bg-accent hover:text-background transition-colors">
          <Plus size={12} className="inline mr-1.5" /> Add Collection
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {collections.map((c) => (
        <div key={c.id} className="group border border-border/40 bg-surface/15 hover:border-accent/40 transition-all p-3.5">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground/80 truncate">{c.name}</p>
              <p className="text-[9px] text-muted font-mono truncate mt-0.5">{c.slug}</p>
            </div>
            <div className="flex gap-1 ml-2 shrink-0">
              <button onClick={() => onEdit(c)} className="p-1 text-muted hover:text-accent transition-colors" title="Edit"><Pencil size={11} /></button>
              <button onClick={() => onDelete(c.id)} className="p-1 text-rose-400/40 hover:text-rose-400 transition-colors" title="Delete"><Trash2 size={11} /></button>
            </div>
          </div>
          {c.description && <p className="mt-1.5 text-[10px] text-muted line-clamp-1">{c.description}</p>}
          <p className="mt-2.5 text-[9px] uppercase tracking-[0.18em] text-foreground/40">{c._count.products} piece{c._count.products !== 1 ? "s" : ""}</p>
        </div>
      ))}
    </div>
  );
}

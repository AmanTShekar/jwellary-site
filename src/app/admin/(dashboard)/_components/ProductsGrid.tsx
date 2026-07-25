import { Package, Plus, Pencil, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface Product { id: string; name: string; slug: string; description: string | null; price: number; images: string[]; specs: { label: string; value: string }[] | null; highlights: string[]; material: string | null; weight: string | null; collection: { id: string; name: string } | null; createdAt: string; }

export default function ProductsGrid({ products, onEdit, onDelete, onAdd }: {
  products: Product[]; onEdit: (p: Product) => void; onDelete: (id: string) => void; onAdd: () => void;
}) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border/40">
        <Package size={32} className="text-muted/40" />
        <p className="mt-3 text-sm text-muted">No products yet</p>
        <button onClick={onAdd} className="mt-5 border border-accent px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-accent hover:bg-accent hover:text-background transition-colors">
          <Plus size={12} className="inline mr-1.5" /> Add Product
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {products.map((p) => {
        const imgs = p.images?.length ? p.images : ["https://placehold.co/400x500?text=No+Image"];
        return (
          <div key={p.id} className="group border border-border/40 bg-surface/15 hover:border-accent/40 transition-all">
            <div className="relative aspect-square overflow-hidden bg-surface/40">
              <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url('${imgs[0]}')` }} />
              {imgs.length > 1 && <div className="absolute top-1.5 right-1.5 bg-background/70 backdrop-blur px-1.5 py-0.5 text-[8px] text-foreground/80 font-mono">{imgs.length}</div>}
              <div className="absolute inset-0 flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 bg-background/60 backdrop-blur-sm transition-opacity">
                <button onClick={() => onEdit(p)} className="p-2 border border-border/60 bg-surface/70 text-foreground hover:border-accent hover:text-accent transition-colors" title="Edit"><Pencil size={12} /></button>
                <button onClick={() => onDelete(p.id)} className="p-2 border border-rose-500/40 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors" title="Delete"><Trash2 size={12} /></button>
              </div>
            </div>
            <div className="p-2.5">
              <p className="text-[11px] text-foreground/80 truncate leading-tight">{p.name}</p>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-[11px] font-serif text-accent">{formatPrice(p.price)}</span>
                <span className="text-[8px] text-muted truncate ml-1">{p.collection?.name ?? ""}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

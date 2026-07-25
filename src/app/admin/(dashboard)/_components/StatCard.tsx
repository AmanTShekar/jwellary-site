export default function StatCard({ icon: Icon, label, value, sub }: { icon: React.ComponentType<{ size?: number }>; label: string; value: string | number; sub?: string }) {
  return (
    <div className="group border border-border/40 bg-surface/15 p-5 transition-all duration-500 hover:border-accent/30 hover:bg-surface/30">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] uppercase tracking-[0.3em] text-foreground/50">{label}</p>
        <span className="text-accent/40 transition-colors group-hover:text-accent/70"><Icon size={15} /></span>
      </div>
      <p className="text-3xl font-serif text-foreground">{typeof value === "number" ? value.toLocaleString() : value}</p>
      {sub && <p className="mt-1.5 text-[11px] uppercase tracking-[0.18em] text-muted">{sub}</p>}
    </div>
  );
}

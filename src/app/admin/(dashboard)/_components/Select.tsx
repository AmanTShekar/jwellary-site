export default function Select({ options, value, onChange, placeholder }: { options: { value: string; label: string }[]; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-background/50 border border-border/60 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent/60 [color-scheme:dark]">
      {placeholder && <option value="" className="bg-surface">{placeholder}</option>}
      {options.map((o) => <option key={o.value} value={o.value} className="bg-surface">{o.label}</option>)}
    </select>
  );
}

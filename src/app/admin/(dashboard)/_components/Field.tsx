import { AlertCircle } from "lucide-react";

export default function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-400"><AlertCircle size={11} /> {error}</p>}
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { X, AlertCircle, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Toast({ message, type, onClose }: { message: string; type: "error" | "success"; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className={cn(
      "fixed bottom-6 right-6 z-50 flex items-center gap-3 border px-5 py-3.5 shadow-2xl shadow-black/40 text-sm backdrop-blur-md",
      type === "error" ? "border-rose-500/40 bg-rose-950/80 text-rose-300" : "border-emerald-500/40 bg-emerald-950/80 text-emerald-300"
    )}>
      {type === "error" ? <AlertCircle size={16} /> : <Check size={16} />}
      {message}
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100"><X size={14} /></button>
    </div>
  );
}

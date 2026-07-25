"use client";

import { X } from "lucide-react";

export function ConfirmDialog({ open, title, message, onConfirm, onCancel }: { open: boolean; title: string; message: string; onConfirm: () => void; onCancel: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/70 backdrop-blur-sm p-4" onClick={onCancel}>
      <div className="w-full max-w-sm border border-border/60 bg-surface p-6 shadow-2xl shadow-black/40" onClick={(e) => e.stopPropagation()}>
        <p className="font-serif text-base text-foreground mb-2">{title}</p>
        <p className="text-sm text-foreground/60 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-foreground/60 hover:text-foreground transition-colors border border-border/60 hover:border-accent/40">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-2 text-[10px] uppercase tracking-[0.24em] bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 transition-colors">Delete</button>
        </div>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="w-full max-w-lg border border-border/60 bg-surface shadow-2xl shadow-black/40 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/40">
          <h2 className="font-display text-lg font-light text-foreground">{title}</h2>
          <button onClick={onClose} className="text-muted hover:text-accent transition-colors" aria-label="Close"><X size={16} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

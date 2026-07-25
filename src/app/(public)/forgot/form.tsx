"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // Simulate API call — real password reset flow goes here when email service is wired
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setSent(true);
  }

  return (
    <section className="flex min-h-[calc(100vh-160px)] items-center justify-center px-6 py-20">
      <div className="w-full max-w-md border border-border bg-surface/40 p-10 text-center">
        <p className="text-[10px] uppercase tracking-[0.5em] text-accent/80">Reset Password</p>
        <h1 className="mt-4 text-4xl md:text-5xl font-display font-light">Forgot Password?</h1>

        {sent ? (
          <div className="mt-8 space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <p className="text-sm text-foreground/80">Check your email</p>
            <p className="text-xs text-muted">If {email ? <span className="font-medium text-foreground/60">{email}</span> : "that email"} is registered, we&rsquo;ve sent a reset link.</p>
          </div>
        ) : (
          <>
            <p className="mt-4 text-sm text-foreground/60">
              Enter your email and we&rsquo;ll send you a reset link.
            </p>
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full border border-border bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent/60"
              />
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 border border-accent bg-accent py-3.5 text-xs uppercase tracking-[0.24em] text-background transition-colors hover:bg-transparent hover:text-accent disabled:opacity-50"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : "Send Reset Link"}
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
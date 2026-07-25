"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Mail, Lock, ArrowRight, Loader2, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      if (result.error === "ACCOUNT_LOCKED" || result.code === "ACCOUNT_LOCKED") {
        setError("Account locked — try again in 15 minutes.");
      } else {
        setError("Invalid admin credentials");
      }
    } else {
      // Verify admin role before redirecting
      const verifyRes = await fetch("/api/auth/session");
      const session = await verifyRes.json();
      if (session?.user?.role === "ADMIN") {
        router.push("/admin");
        router.refresh();
      } else {
        setError("Access denied — admin privileges required.");
      }
    }
  }

  return (
    <section className="flex min-h-[calc(100vh-160px)] items-center justify-center px-6 py-20">
      <div className="w-full max-w-md border border-border bg-surface/40 p-10">
        <div className="text-center mb-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-accent/30 bg-accent/5">
            <ShieldCheck size={24} className="text-accent" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.5em] text-accent">Administrator</p>
          <h1 className="mt-4 text-4xl md:text-5xl font-display font-light">Admin Sign In</h1>
          <p className="mt-3 text-sm text-muted">Restricted access — staff only</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <p className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <div>
            <label className="block text-[10px] uppercase tracking-[0.25em] text-muted mb-2">
              <Mail size={12} className="inline mr-1.5" /> Admin Email
            </label>
            <div className="flex items-center border border-border bg-background px-4 focus-within:border-accent">
              <Mail size={16} className="text-muted shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-transparent px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted/60"
                placeholder="admin@levor.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.25em] text-muted mb-2">
              <Lock size={12} className="inline mr-1.5" /> Password
            </label>
            <div className="flex items-center border border-border bg-background px-4 focus-within:border-accent">
              <Lock size={16} className="text-muted shrink-0" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-transparent px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted/60"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group flex w-full items-center justify-center gap-2 border border-accent bg-accent px-6 py-3.5 text-xs uppercase tracking-[0.22em] text-background transition-colors hover:bg-transparent hover:text-accent disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <>
                Enter Dashboard
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-muted/70">
          Not an admin? <Link href="/login" className="text-accent hover:text-foreground">User login</Link>
        </p>
      </div>
    </section>
  );
}
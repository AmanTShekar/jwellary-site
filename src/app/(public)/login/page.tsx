"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      rememberMe: String(rememberMe),
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      if (result.error === "ACCOUNT_LOCKED" || result.code === "ACCOUNT_LOCKED") {
        setError("Account locked due to multiple failed attempts. Try again in 15 minutes.");
      } else if (result.error === "TOO_MANY_REQUESTS") {
        setError("Too many login attempts. Please wait before trying again.");
      } else {
        setError("Invalid email or password");
      }
    } else {
      try {
        const sessRes = await fetch("/api/auth/session");
        const sess = await sessRes.json();
        if ((sess?.user as { role?: string })?.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/account");
        }
      } catch {
        router.push("/account");
      }
      router.refresh();
    }
  }

  return (
    <section className="flex min-h-[calc(100vh-160px)] items-center justify-center px-6 py-20">
      <div className="w-full max-w-md border border-border bg-surface/40 p-10">
        <div className="text-center mb-10">
          <p className="text-[10px] uppercase tracking-[0.5em] text-accent">Welcome Back</p>
          <h1 className="mt-4 text-4xl md:text-5xl font-display font-light">Sign In</h1>
          <p className="mt-3 text-sm text-muted">Access your LEVOR account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <p className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <div>
            <label className="block text-[10px] uppercase tracking-[0.25em] text-muted mb-2">
              Email
            </label>
            <div className="flex items-center border border-border bg-background px-4 focus-within:border-accent">
              <Mail size={16} className="text-muted shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-transparent px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted/60"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.25em] text-muted mb-2">
              Password
            </label>
            <div className="flex items-center border border-border bg-background px-4 focus-within:border-accent">
              <Lock size={16} className="text-muted shrink-0" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-transparent px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted/60"
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-muted hover:text-foreground transition-colors" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-muted cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-accent"
              />
              Remember me for 30 days
            </label>
            <Link href="/forgot" className="text-xs text-muted hover:text-accent">
              Forgot password?
            </Link>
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
                Sign In
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-muted">
          Don&rsquo;t have an account?{" "}
          <Link href="/register" className="text-accent hover:text-foreground">
            Sign Up
          </Link>
        </p>
      </div>
    </section>
  );
}

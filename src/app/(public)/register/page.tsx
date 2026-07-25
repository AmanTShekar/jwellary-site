"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Mail, Lock, Phone, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { evaluatePassword } from "@/lib/password";

const strengthConfig: Record<string, { label: string; color: string; width: string }> = {
  weak: { label: "Weak", color: "bg-red-500", width: "w-1/4" },
  fair: { label: "Fair", color: "bg-orange-400", width: "w-2/4" },
  strong: { label: "Strong", color: "bg-yellow-400", width: "w-3/4" },
  "very-strong": { label: "Very Strong", color: "bg-emerald-400", width: "w-full" },
};

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const pwStrength = useMemo(() => {
    if (!form.password) return null;
    return evaluatePassword(form.password);
  }, [form.password]);

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }

    // Client-side strength check before submitting
    const pwErr = pwStrength?.errors.length ? pwStrength.errors.join(" · ") : null;
    if (pwErr && pwStrength?.score && pwStrength.score < 4) {
      setError("Password too weak: " + pwErr);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone || undefined,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Registration failed");
      }

      router.push("/login?registered=1");
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  const strength = pwStrength ? strengthConfig[pwStrength.label] : null;

  return (
    <section className="flex min-h-[calc(100vh-160px)] items-center justify-center px-6 py-20">
      <div className="w-full max-w-md border border-border bg-surface/40 p-10">
        <div className="text-center mb-10">
          <p className="text-[10px] uppercase tracking-[0.5em] text-accent">Join LEVOR</p>
          <h1 className="mt-4 text-4xl md:text-5xl font-display font-light">Create Account</h1>
          <p className="mt-3 text-sm text-muted">Begin your bespoke journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <p className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {[
            { key: "name" as const, label: "Full Name", type: "text", icon: User, placeholder: "Jane Doe" },
            { key: "email" as const, label: "Email", type: "email", icon: Mail, placeholder: "you@example.com" },
            { key: "phone" as const, label: "Phone (optional)", type: "tel", icon: Phone, placeholder: "+1 234 567 890" },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-[10px] uppercase tracking-[0.25em] text-muted mb-2">{f.label}</label>
              <div className="flex items-center border border-border bg-background px-4 focus-within:border-accent">
                <f.icon size={16} className="text-muted shrink-0" />
                <input
                  type={f.type}
                  value={form[f.key]}
                  onChange={(e) => update(f.key, e.target.value)}
                  required={f.key !== "phone"}
                  className="w-full bg-transparent px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted/60"
                  placeholder={f.placeholder}
                />
              </div>
            </div>
          ))}

          <div>
            <label className="block text-[10px] uppercase tracking-[0.25em] text-muted mb-2">Password</label>
            <div className="flex items-center border border-border bg-background px-4 focus-within:border-accent">
              <Lock size={16} className="text-muted shrink-0" />
              <input type={showPassword ? "text" : "password"} value={form.password} onChange={(e) => update("password", e.target.value)} required className="w-full bg-transparent px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted/60" placeholder="••••••••" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-muted hover:text-foreground transition-colors" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {form.password && strength && (
              <div className="mt-2">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className={`h-full ${strength.color} ${strength.width} rounded-full transition-all`} />
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider ${strength.color.replace("bg-", "text-")}`}>
                    {strength.label}
                  </span>
                </div>
                {pwStrength && pwStrength.errors.length > 0 && (
                  <ul className="mt-1.5 space-y-0.5">
                    {pwStrength.errors.map((e) => (
                      <li key={e} className="text-[10px] text-white/30">• {e}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.25em] text-muted mb-2">Confirm Password</label>
            <div className="flex items-center border border-border bg-background px-4 focus-within:border-accent">
              <Lock size={16} className="text-muted shrink-0" />
              <input type={showConfirm ? "text" : "password"} value={form.confirm} onChange={(e) => update("confirm", e.target.value)} required className="w-full bg-transparent px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted/60" placeholder="••••••••" />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="text-muted hover:text-foreground transition-colors" aria-label={showConfirm ? "Hide password" : "Show password"}>
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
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
                Create Account
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-accent luxe-link">Sign In</Link>
        </p>
      </div>
    </section>
  );
}

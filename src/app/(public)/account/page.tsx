"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Package, Calendar, User, Loader2, Shield, LogOut, Pencil, Save, X, AlertCircle, Check } from "lucide-react";
import { formatDate, formatPrice, cn } from "@/lib/utils";

export default function AccountPage() {
  const { data: session, status, update } = useSession();
  const user = session?.user as { name?: string; email?: string; role?: string; phone?: string } | undefined;
  const [orders, setOrders] = useState<Record<string, unknown>[]>([]);
  const [bookings, setBookings] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", currentPassword: "", newPassword: "" });

  useEffect(() => {
    if (status !== "authenticated") return;
    setLoading(true);
    Promise.all([
      fetch("/api/orders").then((r) => r.json().catch(() => ({}))),
      fetch("/api/bookings").then((r) => r.json().catch(() => ({}))),
    ]).then(([o, b]) => {
      setOrders(o.orders ?? []);
      setBookings(b.bookings ?? []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name ?? "", phone: user.phone ?? "", currentPassword: "", newPassword: "" });
    }
  }, [user]);

  if (status === "loading") {
    return (
      <section className="flex min-h-[50vh] items-center justify-center gap-2 text-muted py-24">
        <Loader2 size={18} className="animate-spin" />
        <span className="text-xs uppercase tracking-wider">Loading...</span>
      </section>
    );
  }

  if (status !== "authenticated" || !session) {
    return (
      <section className="flex min-h-[50vh] items-center justify-center px-6 py-24">
        <div className="max-w-md text-center">
          <User size={40} className="mx-auto text-muted mb-4" />
          <p className="text-xl font-serif text-foreground/60">Sign in to view your account</p>
          <Link href="/login" className="mt-8 inline-flex items-center gap-2 border border-accent px-8 py-3.5 text-xs uppercase tracking-[0.22em] text-accent transition-colors hover:bg-accent hover:text-background">
            Sign In
          </Link>
        </div>
      </section>
    );
  }

  const handleSaveProfile = async () => {
    setSaving(true); setMessage(null);
    try {
      const r = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          ...(form.newPassword ? { currentPassword: form.currentPassword, newPassword: form.newPassword } : {}),
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.message ?? "Failed");
      if (form.newPassword) {
        // Password changed — invalidate all sessions by signing out
        await signOut({ callbackUrl: "/login?passwordChanged=1" });
        return;
      }
      setMessage({ type: "success", text: "Profile updated" });
      setEditing(false);
      setForm((prev) => ({ ...prev, currentPassword: "", newPassword: "" }));
      await update();
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-border/30 py-20 px-6 lg:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,169,97,0.07)_0%,transparent_65%)] pointer-events-none" />
        <div className="relative mx-auto max-w-5xl">
          <div className="flex flex-col items-center text-center lg:flex-row lg:text-left lg:gap-10">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-accent/30 bg-accent/5 text-3xl font-display text-accent lg:h-28 lg:w-28">
              {(user?.name ?? "U").charAt(0).toUpperCase()}
            </div>
            <div className="mt-5 lg:mt-0">
              <p className="text-[10px] uppercase tracking-[0.5em] text-accent/80">Welcome Back</p>
              <h1 className="mt-3 text-4xl md:text-5xl font-display font-light">{user?.name ?? "My Account"}</h1>
              <p className="mt-2 text-sm text-foreground/50">{user?.email}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-6 lg:py-16">
        <div className="mx-auto max-w-5xl">
          {/* Quick links grid */}
          <div className="grid grid-cols-2 gap-3 mb-12 lg:grid-cols-4 lg:gap-4">
            <QuickLink icon={Package} label="Orders" count={orders.length} href="#orders" />
            <QuickLink icon={Calendar} label="Bookings" count={bookings.length} href="#bookings" />
            {user?.role === "ADMIN" && <QuickLink icon={Shield} label="Admin Panel" href="/admin" accent />}
            <QuickLink icon={LogOut} label="Sign Out" action={() => signOut({ callbackUrl: "/" })} />
          </div>

          {message && (
            <div className={cn("mb-6 flex items-center gap-2 border px-4 py-3 text-sm", message.type === "success" ? "border-emerald-500/30 bg-emerald-950/20 text-emerald-300" : "border-red-500/30 bg-red-950/20 text-red-300")}>
              {message.type === "success" ? <Check size={15} /> : <AlertCircle size={15} />}
              {message.text}
            </div>
          )}

          {/* Profile Section */}
          <div className="mb-12 border border-border/30 bg-surface/10">
            <div className="flex items-center justify-between border-b border-border/30 px-6 py-5 lg:px-7">
              <h2 className="text-2xl font-display font-light">Profile</h2>
              <button
                onClick={() => setEditing(!editing)}
                className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.28em] text-accent transition-colors hover:text-accent-soft"
              >
                {editing ? <X size={13} /> : <Pencil size={13} />}
                {editing ? "Cancel" : "Edit"}
              </button>
            </div>
            <div className="p-6 lg:p-7">
              {editing ? (
                <div className="space-y-5 max-w-md">
                  <div>
                    <label className="mb-1.5 block text-[10px] uppercase tracking-[0.28em] text-muted">Name</label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[10px] uppercase tracking-[0.28em] text-muted">Email</label>
                    <Input value={user?.email ?? ""} disabled className="opacity-50" />
                    <p className="mt-1 text-[10px] text-muted">Email cannot be changed</p>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[10px] uppercase tracking-[0.28em] text-muted">Phone</label>
                    <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 234 567 890" />
                  </div>
                  <div className="border-t border-border/30 pt-5">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-muted mb-4">Change Password (optional)</p>
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-[10px] uppercase tracking-[0.28em] text-muted">Current Password</label>
                        <Input type="password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[10px] uppercase tracking-[0.28em] text-muted">New Password</label>
                        <Input type="password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} placeholder="Min 6 characters" />
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="flex items-center gap-2 border border-accent bg-accent px-6 py-3 text-[10px] uppercase tracking-[0.28em] text-background transition-colors hover:bg-transparent hover:text-accent disabled:opacity-50"
                  >
                    {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                    Save Changes
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <ProfileField label="Name" value={user?.name ?? "—"} />
                  <ProfileField label="Email" value={user?.email ?? "—"} />
                  <ProfileField label="Phone" value={user?.phone ?? "—"} />
                  <ProfileField label="Role" value={user?.role ?? "USER"} />
                </div>
              )}
            </div>
          </div>

          {/* Orders */}
          <div id="orders" className="mb-12">
            <h2 className="text-2xl font-display font-light mb-5">Recent Orders</h2>
            {loading ? (
              <div className="flex items-center gap-2 py-10 text-muted"><Loader2 size={16} className="animate-spin" /> Loading…</div>
            ) : orders.length === 0 ? (
              <div className="border border-dashed border-border/40 py-12 text-center">
                <Package size={28} className="mx-auto text-muted/40" />
                <p className="mt-3 text-sm text-foreground/50">No orders yet</p>
                <Link href="/collections" className="mt-5 inline-flex items-center gap-2 border border-accent px-5 py-2.5 text-[10px] uppercase tracking-[0.22em] text-accent transition-colors hover:bg-accent hover:text-background">
                  Browse Collection
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto border border-border/30 bg-surface/10">
                <table className="w-full text-sm">
                  <thead className="border-b border-border/30 bg-surface/20">
                    <tr>
                      <th className="px-5 py-4 text-left text-[10px] font-normal uppercase tracking-[0.28em] text-muted">Order</th>
                      <th className="px-5 py-4 text-left text-[10px] font-normal uppercase tracking-[0.28em] text-muted">Date</th>
                      <th className="px-5 py-4 text-right text-[10px] font-normal uppercase tracking-[0.28em] text-muted">Total</th>
                      <th className="px-5 py-4 text-center text-[10px] font-normal uppercase tracking-[0.28em] text-muted">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o, i) => {
                      const ord = o as Record<string, unknown>;
                      return (
                        <tr key={i} className="border-b border-border/20 transition-colors hover:bg-surface/30">
                          <td className="px-5 py-4 font-mono text-xs text-foreground/60">#{(ord.id as string)?.slice(0, 8).toUpperCase()}</td>
                          <td className="px-5 py-4 text-xs text-foreground/60">{formatDate(ord.createdAt as string)}</td>
                          <td className="px-5 py-4 text-right text-sm font-serif text-accent">{formatPrice(ord.total as number)}</td>
                          <td className="px-5 py-4 text-center">
                            <StatusBadge status={ord.status as string} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Bookings */}
          <div id="bookings">
            <h2 className="text-2xl font-display font-light mb-5">Upcoming Bookings</h2>
            {loading ? (
              <div className="flex items-center gap-2 py-10 text-muted"><Loader2 size={16} className="animate-spin" /> Loading…</div>
            ) : bookings.length === 0 ? (
              <div className="border border-dashed border-border/40 py-12 text-center">
                <Calendar size={28} className="mx-auto text-muted/40" />
                <p className="mt-3 text-sm text-foreground/50">No bookings yet</p>
                <Link href="/book" className="mt-5 inline-flex items-center gap-2 border border-accent px-5 py-2.5 text-[10px] uppercase tracking-[0.22em] text-accent transition-colors hover:bg-accent hover:text-background">
                  Book Appointment
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto border border-border/30 bg-surface/10">
                <table className="w-full text-sm">
                  <thead className="border-b border-border/30 bg-surface/20">
                    <tr>
                      <th className="px-5 py-4 text-left text-[10px] font-normal uppercase tracking-[0.28em] text-muted">Type</th>
                      <th className="px-5 py-4 text-left text-[10px] font-normal uppercase tracking-[0.28em] text-muted">Date</th>
                      <th className="px-5 py-4 text-center text-[10px] font-normal uppercase tracking-[0.28em] text-muted">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b, i) => {
                      const bk = b as Record<string, unknown>;
                      return (
                        <tr key={i} className="border-b border-border/20 transition-colors hover:bg-surface/30">
                          <td className="px-5 py-4 text-xs uppercase tracking-[0.18em] text-foreground/80">{bk.type as string}</td>
                          <td className="px-5 py-4 text-xs text-foreground/60">{formatDate(bk.date as string)}</td>
                          <td className="px-5 py-4 text-center"><StatusBadge status={bk.status as string} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ─── Helpers ─── */

const STATUS_COLORS: Record<string, string> = {
  PENDING: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  CONFIRMED: "text-blue-400 bg-blue-400/10 border-blue-400/30",
  IN_PROGRESS: "text-purple-400 bg-purple-400/10 border-purple-400/30",
  COMPLETED: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
  CANCELLED: "text-red-400 bg-red-400/10 border-red-400/30",
};

function StatusBadge({ status }: { status: string }) {
  const c = STATUS_COLORS[status] ?? "text-muted bg-surface";
  return <span className={cn("border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em]", c)}>{status}</span>;
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className="w-full border border-border/60 bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-accent placeholder:text-muted/60" />;
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border/30 bg-surface/10 px-5 py-4">
      <p className="text-[10px] uppercase tracking-[0.28em] text-muted">{label}</p>
      <p className="mt-1.5 text-sm text-foreground">{value}</p>
    </div>
  );
}

function QuickLink({ icon: Icon, label, count, href, action, accent }: {
  icon: React.ComponentType<{ size?: number }>;
  label: string;
  count?: number;
  href?: string;
  action?: () => void;
  accent?: boolean;
}) {
  const content = (
    <div className={cn(
      "flex items-center justify-between border bg-surface/10 p-4 transition-colors h-full",
      accent ? "border-accent/40 hover:border-accent" : "border-border/30 hover:border-accent/40",
    )}>
      <div className="flex items-center gap-3">
        <span className={accent ? "text-accent" : "text-muted"}><Icon size={18} /></span>
        <p className={cn("text-sm", accent ? "text-accent" : "text-foreground")}>{label}</p>
      </div>
      {count !== undefined && <span className="text-xl font-serif text-foreground/70">{count}</span>}
    </div>
  );
  if (href) return <Link href={href} className="block">{content}</Link>;
  if (action) return <button onClick={action} className="block w-full text-left">{content}</button>;
  return content;
}

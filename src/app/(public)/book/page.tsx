"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Calendar, Clock, User, Mail, Phone, MessageSquare, ArrowRight, CheckCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { EyebrowHeader } from "@/components/eyebrow-header";
import { csrfHeaders } from "@/lib/csrf-client";
import DateSelector from "@/components/date-selector";

const BOOKING_TYPES = [
  { id: "CONSULTATION" as const, label: "Consultation", desc: "Discuss your ideas with our designer.", icon: MessageSquare },
  { id: "VIEWING" as const, label: "Viewing", desc: "Browse collections in private.", icon: Calendar },
  { id: "APPOINTMENT" as const, label: "Appointment", desc: "General visit to our boutique.", icon: Clock },
];

const TIME_SLOTS = ["10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00"];

const STEPS = ["Type", "Date & Time", "Details"];

interface BookingForm {
  type: string;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
}

const INITIAL: BookingForm = {
  type: "",
  date: "",
  time: "",
  name: "",
  email: "",
  phone: "",
  notes: "",
};

export default function BookPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<BookingForm>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const update = useCallback(
    <K extends keyof BookingForm>(key: K, value: BookingForm[K]) =>
      setForm((f) => ({ ...f, [key]: value })),
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const csrf = await csrfHeaders();
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrf },
        body: JSON.stringify({
          type: form.type,
          date: form.date,
          notes: form.notes || undefined,
        }),
      });

      if (res.status === 401) {
        window.location.href = "/login?next=/book";
        return;
      }

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message ?? "Booking failed");
      }

      setSuccess(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center px-6 py-24">
        <div className="max-w-md w-full border border-border/30 bg-surface/10 p-12 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-accent/30">
            <CheckCircle size={28} className="text-accent" />
          </div>
          <p className="text-xs uppercase tracking-[0.25em] text-accent">Booking Confirmed</p>
          <h2 className="mt-3 text-3xl font-serif">Thank You</h2>
          <p className="mt-4 text-sm text-foreground/60 leading-relaxed">
            Your {BOOKING_TYPES.find((b) => b.id === form.type)?.label?.toLowerCase() ?? ""} has been
            scheduled for {form.date ? new Date(form.date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : ""} at {form.time}.
            We'll send a confirmation to your email shortly.
          </p>
          <Link
            href="/"
            className="mt-10 inline-flex items-center gap-2 border border-border px-8 py-3 text-xs uppercase tracking-wider text-foreground/70 hover:border-accent hover:text-accent"
          >
            Return Home
          </Link>
        </div>
      </section>
    );
  }

  const today = new Date().toISOString().split("T")[0];
  const selectedType = BOOKING_TYPES.find((b) => b.id === form.type);

  return (
    <>
      <EyebrowHeader
        eyebrow="Schedule a Visit"
        title={<>Book an <span className="italic text-accent">Appointment</span></>}
        subtitle={
          <>
            Private consultations in our boutique. Select your date and
            we&rsquo;ll prepare for your arrival.
          </>
        }
      />

      <section className="py-16">
        <div className="mx-auto max-w-2xl px-6">
          {error && (
            <div className="mb-10 border border-red-500/30 bg-red-500/5 px-5 py-3.5 text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="flex items-center justify-center gap-2 mb-16">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full text-[10px] tracking-[0.18em] font-serif transition-all duration-500",
                    i <= step
                      ? "bg-accent text-background shadow-[0_0_16px_rgba(201,169,97,0.3)]"
                      : "border border-border text-muted bg-surface/20"
                  )}
                >
                  {i < step ? <CheckCircle size={14} /> : i + 1}
                </div>
                <span
                  className={cn(
                    "text-[10px] uppercase tracking-[0.28em]",
                    i <= step ? "text-accent" : "text-muted"
                  )}
                >
                  {s}
                </span>
                {i < STEPS.length - 1 && (
                  <div className={cn("w-12 h-px transition-colors duration-500", i < step ? "bg-accent" : "bg-border")} />
                )}
              </div>
            ))}
          </div>

          {step === 0 && (
            <div className="space-y-4">
              {BOOKING_TYPES.map((bt) => (
                <button
                  key={bt.id}
                  onClick={() => { setForm((f) => ({ ...f, type: bt.id })); setStep(1); }}
                  className="group flex w-full items-center gap-5 border border-border/40 bg-surface/15 p-7 text-left transition-all hover:border-accent/40 hover:bg-surface/30 hover:shadow-[0_4px_24px_-8px_rgba(201,169,97,0.12)]"
                >
                  <div className="flex h-10 w-10 items-center justify-center border border-accent/20 text-accent/70 shrink-0 transition-colors group-hover:border-accent/50 group-hover:text-accent">
                    <bt.icon size={20} />
                  </div>
                  <div>
                    <p className="text-base font-serif text-foreground group-hover:text-accent/90 transition-colors">{bt.label}</p>
                    <p className="mt-1 text-xs text-foreground/50">{bt.desc}</p>
                  </div>
                  <ArrowRight size={14} className="ml-auto text-accent/0 group-hover:text-accent transition-all -translate-x-2 group-hover:translate-x-0" />
                </button>
              ))}
            </div>
          )}

          {step === 1 && (
            <div>
              <DateSelector
                value={form.date}
                onChange={(v) => update("date", v)}
                min={today}
              />

              <label className="mt-9 block text-[10px] uppercase tracking-[0.28em] text-muted mb-3">Select Time</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                {TIME_SLOTS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => update("time", t)}
                    className={cn(
                      "border px-3 py-2.5 text-[11px] uppercase tracking-[0.18em] transition-all",
                      form.time === t
                        ? "border-accent bg-accent text-background shadow-[0_0_12px_rgba(201,169,97,0.25)]"
                        : "border-border/60 text-foreground/70 hover:border-accent/40 hover:text-accent"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="mt-12 flex gap-4 justify-between">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="border border-border px-8 py-3.5 text-xs uppercase tracking-[0.24em] text-foreground/70 hover:border-accent hover:text-accent transition-colors"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (form.date && form.time) setStep(2);
                  }}
                  disabled={!form.date || !form.time}
                  className="border border-accent bg-accent px-8 py-3.5 text-xs uppercase tracking-[0.24em] text-background transition-all hover:bg-transparent hover:text-accent disabled:opacity-40"
                >
                  Continue <ArrowRight size={13} className="inline ml-1.5" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h3 className="text-2xl font-display font-light text-center mb-4 text-foreground/80">Your Details</h3>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">
                  <User size={12} className="inline mr-1.5" /> Full Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent transition-colors"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">
                    <Mail size={12} className="inline mr-1.5" /> Email
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">
                    <Phone size={12} className="inline mr-1.5" /> Phone
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    placeholder="+1 234 567 890"
                    className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">Notes</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  placeholder="Any preferences or questions…"
                  className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent transition-colors resize-none"
                />
              </div>

              <div className="border border-border/40 bg-surface/15 p-6 space-y-2">
                <p className="text-[10px] uppercase tracking-[0.28em] text-accent/70">Summary</p>
                <p className="text-base font-serif text-foreground">{selectedType?.label}</p>
                <p className="text-sm text-foreground/60">
                  {form.date ? new Date(form.date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : ""}
                  {" "}at {form.time}
                </p>
              </div>

              <div className="flex gap-4 pt-2 justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="border border-border px-8 py-3.5 text-xs uppercase tracking-[0.24em] text-foreground/70 hover:border-accent hover:text-accent transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="group flex items-center gap-2 border border-accent bg-accent px-8 py-3.5 text-xs uppercase tracking-[0.24em] text-background transition-all hover:bg-transparent hover:text-accent disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <>
                      Confirm Booking <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
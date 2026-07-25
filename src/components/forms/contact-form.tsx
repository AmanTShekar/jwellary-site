"use client";

import { useState, useCallback } from "react";
import { Mail, Phone, MapPin, ArrowRight, Loader2, CheckCircle } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Field {
  key: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  full?: boolean;
}

const DEFAULT_FIELDS: Field[] = [
  { key: "name", label: "Full Name", placeholder: "Jane Doe", required: true },
  { key: "email", label: "Email", type: "email", placeholder: "you@example.com", required: true },
  { key: "subject", label: "Subject", placeholder: "How can we help?", full: true },
];

interface ContactFormProps {
  fields?: Field[];
  variant?: "page" | "inline";
}

export function ContactForm({ fields = DEFAULT_FIELDS, variant = "page" }: ContactFormProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const update = useCallback((key: string, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, message }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message ?? "Submission failed");
      }

      setSuccess(true);
      setValues({});
      setMessage("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className={cn(
        "border border-accent/30 bg-surface/10 p-10 text-center",
        variant === "inline" ? "" : "mx-auto max-w-md"
      )}>
        <CheckCircle size={28} className="mx-auto text-accent mb-4" />
        <p className="text-xs uppercase tracking-[0.25em] text-accent">Message Sent</p>
        <h3 className="mt-2 text-2xl font-serif">Thank You</h3>
        <p className="mt-3 text-sm text-foreground/60">
          We'll get back to you within 48 hours.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="mt-6 text-xs uppercase tracking-[0.2em] text-foreground/60 hover:text-accent"
        >
          Send Another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="border border-red-500/30 bg-red-500/5 px-5 py-3.5 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        {fields.map((field) => (
          <div key={field.key} className={field.full ? "sm:col-span-2" : ""}>
            <label className="block text-[9px] uppercase tracking-[0.25em] text-muted mb-2">
              {field.label}{field.required ? " *" : ""}
            </label>
            <input
              type={field.type ?? "text"}
              required={field.required}
              value={values[field.key] ?? ""}
              onChange={(e) => update(field.key, e.target.value)}
              placeholder={field.placeholder}
              className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent/60 transition-colors"
            />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-[9px] uppercase tracking-[0.25em] text-muted mb-2">Message *</label>
        <textarea
          required
          rows={variant === "inline" ? 4 : 5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your enquiry..."
          className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent/60 transition-colors resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="group inline-flex items-center gap-2 border border-accent bg-accent px-10 py-4 text-xs uppercase tracking-[0.24em] text-background transition-all hover:bg-transparent hover:text-accent hover:shadow-[0_0_25px_rgba(201,169,97,0.12)] disabled:opacity-50"
      >
        {submitting ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <>
            Send Message
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </>
        )}
      </button>
    </form>
  );
}

interface ContactInfoCard {
  icon: typeof Mail;
  label: string;
  value: string;
  href: string;
}

export function ContactInfo({ cards }: { cards?: ContactInfoCard[] }) {
  const items = cards ?? [
    { icon: Mail, label: "Email", value: "hello@levor.com", href: "mailto:hello@levor.com" },
    { icon: Phone, label: "Phone", value: "+1 (234) 567-890", href: "tel:+1234567890" },
    { icon: MapPin, label: "Boutique", value: "5th Avenue, New York", href: "#" },
  ];

  return (
    <div className="flex flex-col gap-4">
      {items.map((c) => (
        <a
          key={c.label}
          href={c.href}
          className="flex items-center gap-4 border border-border/30 bg-surface/10 p-5 transition-colors hover:border-accent/50"
        >
          <c.icon size={18} className="text-accent/60 shrink-0" />
          <div>
            <p className="text-[9px] uppercase tracking-[0.25em] text-muted">{c.label}</p>
            <p className="text-sm text-foreground mt-0.5">{c.value}</p>
          </div>
        </a>
      ))}
      <div className="border border-border/30 bg-surface/10 p-5 text-center mt-auto">
        <p className="text-xs uppercase tracking-[0.22em] text-accent">Schedule a Visit</p>
        <Link
          href="/book"
          className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-foreground/70 hover:text-accent"
        >
          Book Now <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

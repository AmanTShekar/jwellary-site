"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";

const footerLinks = {
  shop: [
    { label: "Collections", href: "/collections" },
    { label: "Custom Orders", href: "/custom" },
    { label: "Book a Visit", href: "/book" },
  ],
  maison: [
    { label: "Our Story", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ],
  account: [
    { label: "Login", href: "/login" },
    { label: "Sign Up", href: "/register" },
    { label: "Admin", href: "/admin" },
  ],
};

const social = [
  { label: "Instagram", href: "https://instagram.com/levorjewellery" },
  { label: "Pinterest", href: "#" },
  { label: "WhatsApp", href: "#" },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail("");
    setTimeout(() => setSubscribed(false), 3500);
  };

  return (
    <footer className="relative bg-background-2 border-t border-border/60 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,169,97,0.04)_0%,transparent_60%)] pointer-events-none" />

      {/* Brand statement */}
      <div className="relative border-b border-border/40">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-24 text-center">
          <p className="text-[10px] uppercase tracking-[0.5em] text-accent/70">The LEVOR Maison</p>
          <h2 className="font-display mt-8 text-4xl md:text-6xl lg:text-7xl font-light italic text-foreground/90 leading-[1.05]">
            Adornments that<br />
            <span className="text-accent italic">outlive</span> moments.
          </h2>
          <p className="mx-auto mt-10 max-w-xl text-sm md:text-base text-foreground/55 leading-relaxed">
            Three decades of devotion. Each piece hand-forged, certified,
            and entrusted to its keeper. Discover quiet luxury.
          </p>
        </div>
      </div>

      {/* Newsletter + links grid */}
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10 py-20">
        <div className="grid gap-14 md:grid-cols-12">
          {/* Newsletter */}
          <div className="md:col-span-5">
            <h3 className="text-xs uppercase tracking-[0.3em] text-accent/80">The Inner Circle</h3>
            <p className="mt-5 text-sm text-foreground/55 leading-relaxed max-w-sm">
              Private previews, atelier dispatches, and first access to
              one-of-one creations.
            </p>
            <form onSubmit={handleSubscribe} className="mt-8 flex items-center border-b border-border/80 pb-3 max-w-sm focus-within:border-accent transition-colors">
              <Mail size={15} className="text-muted shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="ml-3 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
                required
              />
              <button
                type="submit"
                className="text-accent hover:text-accent-soft transition-colors shrink-0"
                aria-label="Subscribe"
              >
                <ArrowRight size={16} />
              </button>
            </form>
            {subscribed && (
              <p className="mt-3 text-[11px] uppercase tracking-[0.22em] text-accent animate-fade-up">
                ✦ Welcome to the maison
              </p>
            )}
          </div>

          {/* Link columns */}
          <div className="md:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-10">
            {Object.entries(footerLinks).map(([title, links]) => (
              <div key={title}>
                <h4 className="text-[10px] uppercase tracking-[0.3em] text-accent/70">{title}</h4>
                <ul className="mt-6 space-y-3.5">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-foreground/65 luxe-link hover:text-accent transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Social row */}
        <div className="mt-16 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-border/40 pt-10">
          <div className="flex items-center gap-6">
            {social.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] uppercase tracking-[0.28em] text-foreground/50 luxe-link hover:text-accent"
              >
                {s.label}
              </a>
            ))}
          </div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-muted">
            © {new Date().getFullYear()} LEVOR Maison — All rights reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
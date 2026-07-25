"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  Menu,
  X,
  ShoppingBag,
  User,
  ChevronDown,
  LogOut,
  Package,
  Calendar,
  Shield,
  Search,
  UserCircle,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/components/providers/cart-provider";

const navLinks = [
  { label: "Collections", href: "/collections" },
  { label: "Custom", href: "/custom" },
  { label: "Book", href: "/book" },
  { label: "About", href: "/about" },
];

const announcements = [
  "Complimentary worldwide shipping on all orders",
  "Bespoke consultations available by appointment",
  "GIA-certified · Lifetime warranty on every piece",
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { itemCount } = useCart();
  const { data: session, status } = useSession();
  const user = session?.user as { name?: string; email?: string; role?: string } | undefined;
  const isLoggedIn = status === "authenticated" && !!session;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="sticky top-0 z-50">
      {/* Announcement bar */}
      <div className="overflow-hidden border-b border-border/40 bg-background-2 text-foreground/50">
        <div className="announcement-marquee whitespace-nowrap py-2.5 text-[10px] uppercase tracking-[0.3em]">
          {[...announcements, ...announcements, ...announcements, ...announcements].map((a, i) => (
            <span key={i} className="px-8 inline-flex items-center gap-3">
              <span className="text-accent/60">✦</span>
              {a}
            </span>
          ))}
        </div>
      </div>

      {/* Main nav */}
      <div
        className={cn(
          "border-b bg-background/85 backdrop-blur-xl transition-all duration-500",
          scrolled ? "border-border/40 py-0" : "border-border/30 py-0"
        )}
      >
        <nav className="mx-auto grid grid-cols-3 items-center px-6 lg:px-10 h-20 max-w-[1400px]">
          {/* LEFT: nav links */}
          <ul className="hidden lg:flex items-center gap-8 text-[11px] uppercase tracking-[0.28em]">
            {navLinks.slice(0, 2).map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="luxe-link text-foreground/75 transition-colors hover:text-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* CENTER: Logo */}
          <div className="flex justify-center">
            <Link
              href="/"
              className="text-xl lg:text-2xl font-serif tracking-[0.35em] text-foreground shrink-0 transition-all hover:text-accent"
            >
              LEVOR
            </Link>
          </div>

          {/* RIGHT: actions */}
          <div className="flex items-center justify-end gap-5">
            <ul className="hidden lg:flex items-center gap-8 text-[11px] uppercase tracking-[0.28em]">
              {navLinks.slice(2).map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="luxe-link text-foreground/75 transition-colors hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Search */}
            <button
              onClick={() => setSearchOpen((s) => !s)}
              className="text-foreground/70 transition-colors hover:text-accent"
              aria-label="Search"
            >
              <Search size={18} />
            </button>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative text-foreground/70 transition-colors hover:text-accent"
              aria-label={`Cart with ${itemCount} items`}
            >
              <ShoppingBag size={18} />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-medium text-background">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Account dropdown */}
            <div className="hidden lg:block relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-expanded={dropdownOpen}
                className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.28em] text-foreground/75 transition-colors hover:text-accent"
              >
                <User size={16} />
                <ChevronDown size={11} className={cn("transition-transform", dropdownOpen && "rotate-180")} />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-4 w-60 border border-border/60 bg-surface/95 backdrop-blur-xl shadow-2xl shadow-black/40 animate-fade-up">
                  {isLoggedIn ? (
                    <>
                      <div className="border-b border-border/40 px-5 py-4">
                        <p className="text-sm font-serif text-foreground truncate">{user?.name ?? "Account"}</p>
                        <p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-muted">Signed In</p>
                      </div>
                      <Link href="/account" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 border-b border-border/30 px-5 py-3.5 text-xs uppercase tracking-[0.18em] text-foreground/70 hover:text-accent">
                        <UserCircle size={14} /> My Account
                      </Link>
                      <Link href="/account#orders" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 border-b border-border/30 px-5 py-3.5 text-xs uppercase tracking-[0.18em] text-foreground/70 hover:text-accent">
                        <Package size={14} /> My Orders
                      </Link>
                      <Link href="/account#bookings" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 border-b border-border/30 px-5 py-3.5 text-xs uppercase tracking-[0.18em] text-foreground/70 hover:text-accent">
                        <Calendar size={14} /> My Bookings
                      </Link>
                      {user?.role === "ADMIN" && (
                        <Link href="/admin" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 border-b border-border/30 px-5 py-3.5 text-xs uppercase tracking-[0.18em] text-accent hover:text-accent-soft">
                          <Shield size={14} /> Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={() => { signOut({ callbackUrl: "/" }); setDropdownOpen(false); }}
                        className="flex w-full items-center gap-3 px-5 py-3.5 text-xs uppercase tracking-[0.18em] text-red-400 hover:text-red-300"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </>
                  ) : (
                    <div className="py-2">
                      <Link href="/login" onClick={() => setDropdownOpen(false)} className="block border-b border-border/30 px-5 py-3.5 text-xs uppercase tracking-[0.18em] text-foreground/70 hover:text-accent">
                        Login
                      </Link>
                      <Link href="/register" onClick={() => setDropdownOpen(false)} className="block px-5 py-3.5 text-xs uppercase tracking-[0.18em] text-foreground/70 hover:text-accent">
                        Create Account
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden text-foreground"
              aria-label="Toggle menu"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {/* Search strip */}
        {searchOpen && (
          <div className="border-t border-border/40 bg-background/95 backdrop-blur-xl animate-fade-up">
            <div className="mx-auto max-w-3xl px-6 py-8">
              <div className="flex items-center gap-4 border-b border-border pb-4">
                <Search size={18} className="text-muted" />
                <input
                  autoFocus
                  placeholder="Search the collection…"
                  className="flex-1 bg-transparent text-base text-foreground placeholder:text-muted focus:outline-none font-serif italic text-lg"
                />
                <button onClick={() => setSearchOpen(false)} className="text-muted hover:text-foreground" aria-label="Close search">
                  <X size={16} />
                </button>
              </div>
              <div className="mt-5 flex flex-wrap gap-3 text-[10px] uppercase tracking-[0.22em]">
                {["Rings", "Necklaces", "Earrings", "Bracelets", "Bespoke"].map((t) => (
                  <Link key={t} href={`/collections?q=${t.toLowerCase()}`} onClick={() => setSearchOpen(false)} className="border border-border/60 px-4 py-2 text-foreground/70 hover:border-accent hover:text-accent transition-colors">
                    {t}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile fullscreen overlay */}
      <div
        className={cn(
          "lg:hidden fixed inset-0 z-40 bg-background/98 backdrop-blur-xl transition-all duration-500",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      >
        <div className="flex h-full flex-col justify-between px-6 py-24 overflow-y-auto">
          <nav className="flex flex-col gap-7">
            {[
              { label: "Home", href: "/" },
              ...navLinks,
              { label: "Contact", href: "/contact" },
            ].map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: `${i * 60}ms` }}
                className={cn(
                  "text-3xl font-serif italic text-foreground/80 transition-all hover:text-accent",
                  open ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-border/60 pt-8 flex flex-col gap-4">
            {isLoggedIn ? (
              <>
                <p className="text-xs uppercase tracking-[0.22em] text-muted">{user?.name ?? "Signed In"}</p>
                <Link href="/account" onClick={() => setOpen(false)} className="text-xs uppercase tracking-[0.22em] text-foreground/70 hover:text-accent">My Account</Link>
                <Link href="/account#orders" onClick={() => setOpen(false)} className="text-xs uppercase tracking-[0.22em] text-foreground/70 hover:text-accent">My Orders</Link>
                {user?.role === "ADMIN" && <Link href="/admin" onClick={() => setOpen(false)} className="text-xs uppercase tracking-[0.22em] text-accent hover:text-accent-soft">Admin Panel</Link>}
                <button onClick={() => { signOut({ callbackUrl: "/" }); setOpen(false); }} className="text-left text-xs uppercase tracking-[0.22em] text-red-400">Sign Out</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-foreground/70 hover:text-accent">
                  Login <ArrowRight size={14} />
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-foreground/70 hover:text-accent">
                  Create Account <ArrowRight size={14} />
                </Link>
                <Link href="/cart" onClick={() => setOpen(false)} className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-foreground/70 hover:text-accent">
                  Cart ({itemCount}) <ArrowRight size={14} />
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
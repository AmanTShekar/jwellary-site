"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, ShoppingBag, Calendar } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/collections", icon: Search, label: "Shop" },
  { href: "/cart", icon: ShoppingBag, label: "Cart", showCount: true },
  { href: "/book", icon: Calendar, label: "Book" },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const { itemCount } = useCart();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border/60 bg-background/92 backdrop-blur-xl">
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-1 py-3 text-[9px] uppercase tracking-[0.22em] transition-colors",
                  active ? "text-accent" : "text-foreground/60 hover:text-foreground"
                )}
              >
                <item.icon size={18} />
                {item.showCount && itemCount > 0 && (
                  <span className="absolute top-2 right-[28%] flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[9px] font-medium text-background">
                    {itemCount}
                  </span>
                )}
                <span>{item.label}</span>
                {active && <span className="absolute top-0 h-px w-8 bg-accent" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
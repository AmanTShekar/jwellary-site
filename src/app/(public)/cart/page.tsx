"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag, Loader2, CheckCircle } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { csrfHeaders } from "@/lib/csrf-client";
import { cn, formatPrice } from "@/lib/utils";
import { EyebrowHeader } from "@/components/eyebrow-header";

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateQuantity, clearCart, subtotal, itemCount } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const handleCheckout = async () => {
    setError("");
    setSubmitting(true);

    try {
      const orderItems = items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
      }));

      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (idempotencyKey) headers["idempotency-key"] = idempotencyKey;
      const csrf = await csrfHeaders();
      Object.assign(headers, csrf);

      const res = await fetch("/api/orders", {
        method: "POST",
        headers,
        body: JSON.stringify({ items: orderItems }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        throw new Error(data.message ?? "Checkout failed");
      }

      clearCart();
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
          <p className="text-xs uppercase tracking-[0.25em] text-accent">Order Placed</p>
          <h2 className="mt-3 text-3xl font-serif">Thank You</h2>
          <p className="mt-4 text-sm text-foreground/60 leading-relaxed">
            Your order has been submitted. You&rsquo;ll receive a confirmation
            with tracking details shortly.
          </p>
          <Link
            href="/collections"
            className="mt-10 inline-flex items-center gap-2 border border-border px-8 py-3 text-xs uppercase tracking-[0.22em] text-foreground/70 hover:border-accent hover:text-accent"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <EyebrowHeader
        eyebrow="Your Selection"
        title={<>Shopping <span className="italic text-accent">Cart</span></>}
      />

      <section className="py-16">
        <div className="mx-auto max-w-5xl px-6">
          {error && (
            <div className="mb-8 border border-red-500/30 bg-red-500/5 px-5 py-3.5 text-sm text-red-400">
              {error}
            </div>
          )}

          {items.length === 0 ? (
            <div className="text-center py-20">
              <ShoppingBag size={40} className="mx-auto text-muted mb-4" />
              <p className="text-xl font-serif text-foreground/60">Your cart is empty</p>
              <Link
                href="/collections"
                className="mt-8 inline-flex items-center gap-2 border border-accent px-8 py-3.5 text-xs uppercase tracking-[0.22em] text-accent hover:bg-accent hover:text-background"
              >
                Explore Collection <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-5">
                {items.map((item) => (
                  <div key={item.productId} className="group flex gap-6 border border-border/30 bg-surface/10 p-5 transition-colors hover:border-accent/30 hover:bg-surface/20">
                    <Link href={`/collections/${item.productId}`} className="h-28 w-28 shrink-0 overflow-hidden bg-surface/40">
                      <div
                        className="h-full w-full bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                        style={{ backgroundImage: `url('${item.image}')` }}
                      />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div>
                        {item.material && <p className="text-[8px] uppercase tracking-[0.3em] text-muted">{item.material}</p>}
                        <h3 className="mt-1 text-lg font-serif text-foreground transition-colors group-hover:text-accent/90">{item.name}</h3>
                      </div>
                      <div className="flex items-end justify-between mt-auto pt-4">
                        <div className="inline-flex items-center border border-border/60 bg-background/40">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="px-3 py-2 text-foreground/50 transition-colors hover:text-accent"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} />
                          </button>
                          <span className={cn("px-3 text-sm tabular-nums min-w-[40px] text-center", item.quantity > 1 ? "text-foreground" : "text-muted")}>
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="px-3 py-2 text-foreground/50 transition-colors hover:text-accent"
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <div className="flex items-center gap-5">
                          <p className="text-sm font-serif text-accent">{formatPrice(item.price * item.quantity)}</p>
                          <button
                            onClick={() => removeItem(item.productId)}
                            className="text-muted/50 transition-colors hover:text-rose-400"
                            aria-label="Remove item"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-10 border border-border/30 bg-surface/10 p-8">
                <p className="text-[10px] uppercase tracking-[0.4em] text-accent/80 mb-6">Order Summary</p>
                <div className="space-y-3.5 border-b border-border/30 pb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/70">Subtotal · {itemCount} items</span>
                    <span className="text-foreground">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/70">Making & Handling</span>
                    <span className="text-foreground/70">Included</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/70">GST & Tax</span>
                    <span className="text-foreground/70">Included</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground/70">Shipping</span>
                    <span className="text-foreground/70">Complimentary</span>
                  </div>
                </div>
                <div className="flex justify-between pt-5">
                  <span className="text-lg font-display text-foreground">Total</span>
                  <span className="text-2xl font-serif text-accent">{formatPrice(subtotal)}</span>
                </div>
              </div>

              <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-end">
                <Link
                  href="/collections"
                  className="border border-border px-8 py-4 text-xs uppercase tracking-[0.28em] text-foreground/70 hover:border-accent hover:text-accent transition-colors text-center"
                >
                  Continue Shopping
                </Link>
                <button
                  onClick={handleCheckout}
                  disabled={submitting}
                  className="group flex items-center justify-center gap-2 border border-accent bg-accent px-8 py-4 text-xs uppercase tracking-[0.28em] text-background transition-all hover:bg-transparent hover:text-accent disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <>
                      Proceed to Checkout
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
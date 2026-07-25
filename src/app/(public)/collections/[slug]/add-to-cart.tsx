"use client";

import { useState } from "react";

import { ShoppingBag, Check } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { cn } from "@/lib/utils";

interface ProductData {
  name: string;
  price: number;
  material: string;
  img: string;
  description: string;
}

export function AddToCartSection({ product }: { product: ProductData }) {
  const { addItem, items } = useCart();
  const [added, setAdded] = useState(false);

  const inCart = items.some((i) => i.name === product.name);

  const handle = () => {
    addItem({
      productId: product.name.toLowerCase().replace(/\s+/g, "-"),
      name: product.name,
      price: product.price,
      image: product.img,
      material: product.material,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="flex gap-4 pt-4">
      <button
        onClick={handle}
        className={cn(
          "group flex items-center gap-2 px-10 py-4 text-xs uppercase tracking-[0.24em] transition-all",
          inCart
            ? "border border-accent/50 text-accent"
            : "border border-accent bg-accent text-background hover:bg-transparent hover:text-accent hover:shadow-[0_0_25px_rgba(201,169,97,0.12)]"
        )}
      >
        {added ? (
          <><Check size={14} /> Added</>
        ) : inCart ? (
          <><ShoppingBag size={14} /> In Cart</>
        ) : (
          <><ShoppingBag size={14} /> Add to Cart</>
        )}
      </button>
      <a
        href="/cart"
        className="border border-border px-10 py-4 text-xs uppercase tracking-[0.24em] text-foreground/70 hover:border-accent hover:text-accent transition-all"
      >
        View Cart
      </a>
    </div>
  );
}

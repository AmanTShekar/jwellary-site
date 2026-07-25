"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useCarousel } from "@/components/use-carousel";

interface ProductCardCarouselProps {
  images: string[];
  interval?: number;
}

export function ProductCardCarousel({ images, interval = 4200 }: ProductCardCarouselProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { current, setCurrent } = useCarousel(images.length, interval, !isHovered);

  if (!images.length) return null;

  return (
    <div
      className="relative aspect-[4/5] overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setCurrent(0); }}
    >
      {images.map((src, i) => (
        <div
          key={i}
          className={cn(
            "absolute inset-0 bg-cover bg-center transition-all duration-[900ms] duotone",
            i === current ? "opacity-100 scale-100" : "opacity-0 scale-[1.06]",
            isHovered && i === current && "scale-[1.04]"
          )}
          style={{ backgroundImage: `url('${src}')` }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-surface/60 via-transparent to-transparent pointer-events-none" />

      {/* Edition badge */}
      {images.length > 1 && (
        <div className="absolute top-4 left-4 text-[9px] uppercase tracking-[0.28em] text-foreground/60 mix-blend-difference">
          {String(current + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </div>
      )}

      {/* Refined dot row */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
          {images.map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-px transition-all duration-500 bg-foreground/60",
                i === current ? "w-6 bg-accent" : "w-3 opacity-40"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
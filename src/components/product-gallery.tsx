"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCarousel } from "@/components/use-carousel";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const { current, next, prev, setCurrent } = useCarousel(images.length, 0);
  const [zoom, setZoom] = useState({ x: 50, y: 50 });
  const [isZooming, setIsZooming] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [next, prev]);

  if (!images.length) return null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoom({ x, y });
    setIsZooming(true);
  };

  return (
    <div className="flex gap-4 lg:gap-5 lg:sticky lg:top-32">
      {/* Vertical thumbs — desktop */}
      {images.length > 1 && (
        <div className="hidden lg:flex flex-col gap-3">
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Thumbnail ${i + 1}`}
              className={cn(
                "group relative w-20 h-24 overflow-hidden bg-cover bg-center border transition-all duration-300",
                i === current
                  ? "border-accent opacity-100"
                  : "border-border/40 opacity-60 hover:opacity-95 hover:border-border"
              )}
              style={{ backgroundImage: `url('${src}')` }}
            >
              {i === current && (
                <span className="absolute inset-y-0 left-0 w-px bg-accent animate-fade-up" />
              )}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1">
        {/* Main image */}
        <div
          ref={frameRef}
          className="relative aspect-[4/5] overflow-hidden border border-border/30 bg-surface/10 group cursor-zoom-in"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setIsZooming(false)}
        >
          {images.map((src, i) => (
            <div
              key={i}
              className={cn(
                "absolute inset-0 bg-cover bg-center transition-opacity duration-500 duotone group-hover:filter-none",
                i === current ? "opacity-100" : "opacity-0",
                isZooming && i === current ? "transition-transform duration-200" : "transition-transform duration-500"
              )}
              style={{
                backgroundImage: `url('${src}')`,
                transformOrigin: isZooming && i === current ? `${zoom.x}% ${zoom.y}%` : "center",
                transform: isZooming && i === current ? "scale(2.4)" : "scale(1)",
              }}
              aria-hidden={i !== current}
              aria-label={name}
            />
          ))}

          {/* Subtle gold frame on hover */}
          <span className="pointer-events-none absolute inset-0 border border-accent/0 group-hover:border-accent/30 transition-colors duration-500" />

          {images.length > 1 && (
            <>
              {/* Mini arrow controls */}
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center bg-background/60 text-foreground/70 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/85 border border-border/30 backdrop-blur-sm"
                aria-label="Previous image"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center bg-background/60 text-foreground/70 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/85 border border-border/30 backdrop-blur-sm"
                aria-label="Next image"
              >
                <ChevronRight size={18} />
              </button>

              {/* Refined index */}
              <div className="absolute top-4 right-4 bg-background/70 backdrop-blur px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-foreground/75 border border-border/30">
                {String(current + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
              </div>
            </>
          )}
        </div>

        {/* Horizontal thumbs — mobile */}
        {images.length > 1 && (
          <div className="lg:hidden mt-3 flex gap-2 overflow-x-auto no-scrollbar">
            {images.map((src, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                aria-label={`Thumbnail ${i + 1}`}
                className={cn(
                  "shrink-0 w-16 h-20 bg-cover bg-center border transition-all",
                  i === current ? "border-accent opacity-100" : "border-border/30 opacity-60"
                )}
                style={{ backgroundImage: `url('${src}')` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
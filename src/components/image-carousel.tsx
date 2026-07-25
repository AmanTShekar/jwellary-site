"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCarousel } from "@/components/use-carousel";

interface ImageCarouselProps {
  images: string[];
  aspectRatio?: string;
  interval?: number;
  className?: string;
  showThumbnails?: boolean;
  thumbnailPosition?: "bottom" | "right";
  onImageClick?: () => void;
}

export function ImageCarousel({
  images,
  aspectRatio = "4/5",
  interval = 4000,
  className,
  showThumbnails = false,
  thumbnailPosition = "bottom",
  onImageClick,
}: ImageCarouselProps) {
  const [isPaused, setIsPaused] = useState(false);
  const { current, next, prev, setCurrent } = useCarousel(images.length, interval, isPaused);

  if (!images.length) return null;

  return (
    <div
      className={cn("relative overflow-hidden group", className)}
      style={{ aspectRatio }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {images.map((src, i) => (
        <div
          key={i}
          className={cn(
            "absolute inset-0 bg-cover bg-center transition-opacity duration-700",
            i === current ? "opacity-100" : "opacity-0"
          )}
          style={{ backgroundImage: `url('${src}')` }}
          onClick={onImageClick}
        />
      ))}

      {images.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center bg-black/40 text-white/80 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60"
            aria-label="Previous"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center bg-black/40 text-white/80 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60"
            aria-label="Next"
          >
            <ChevronRight size={16} />
          </button>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === current ? "w-5 bg-white/90" : "w-1.5 bg-white/40 hover:bg-white/60"
                )}
                aria-label={`Image ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}

      {showThumbnails && images.length > 1 && (
        <div
          className={cn(
            "flex gap-2",
            thumbnailPosition === "right"
              ? "absolute right-2 top-1/2 -translate-y-1/2 flex-col"
              : "mt-3"
          )}
        >
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={cn(
                "shrink-0 w-12 h-12 bg-cover bg-center border-2 transition-all",
                i === current ? "border-white/80 opacity-100" : "border-transparent opacity-50 hover:opacity-80"
              )}
              style={{ backgroundImage: `url('${src}')` }}
              aria-label={`Thumbnail ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
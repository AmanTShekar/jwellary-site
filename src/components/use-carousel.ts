"use client";
import { useState, useEffect, useCallback } from "react";

export function useCarousel(count: number, interval = 5000, paused = false) {
  const [current, setCurrent] = useState(0);
  const next = useCallback(() => setCurrent((c) => (c + 1) % count), [count]);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + count) % count), [count]);
  const go = useCallback((i: number) => setCurrent(i), []);
  useEffect(() => {
    if (count <= 1 || paused) return;
    const t = setInterval(next, interval);
    return () => clearInterval(t);
  }, [count, interval, next, paused]);
  return { current, next, prev, go, setCurrent };
}
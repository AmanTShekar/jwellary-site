"use client";

import { useEffect, useRef, type ReactNode, type ElementType } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: 1 | 2 | 3 | 4 | 5 | 6;
  as?: ElementType;
  /** Make the wrapper inherit full height (useful when children use absolute positioning). */
  fullHeight?: boolean;
}

export function Reveal({ children, className = "", delay, as = "div", fullHeight = false }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -80px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const Tag = as as ElementType;
  const delayClass = delay ? ` reveal-delay-${delay}` : "";
  const heightClass = fullHeight ? " h-full" : "";

  return (
    <Tag
      ref={ref as React.Ref<HTMLElement>}
      className={`reveal${delayClass}${heightClass} ${className}`}
    >
      {children}
    </Tag>
  );
}
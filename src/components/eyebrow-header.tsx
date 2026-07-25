import { cn } from "@/lib/utils";
import { Reveal } from "@/components/reveal";

interface EyebrowHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  meta?: string;
  className?: string;
}

/**
 * Shared editorial page header — matches the home/landing style:
 *  - centre-justified
 *  - gold eyebrow in tracking caps
 *  - large display serif (Cormorant) title
 *  - optional subtitle + decorative side rules + meta label
 *  - border-bottom + subtle ambient glow
 */
export function EyebrowHeader({ eyebrow, title, subtitle, meta, className }: EyebrowHeaderProps) {
  return (
    <section className={cn("relative overflow-hidden border-b border-border/30 py-28 text-center", className)}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,169,97,0.07)_0%,transparent_65%)] pointer-events-none" />
      <div className="relative mx-auto max-w-7xl px-6">
        <Reveal>
          <p className="text-[10px] uppercase tracking-[0.5em] text-accent/80">{eyebrow}</p>
          <h1 className="mt-6 text-5xl md:text-6xl lg:text-7xl font-display font-light leading-[1.05]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-7 max-w-xl mx-auto text-sm md:text-base text-foreground/60 leading-relaxed">
              {subtitle}
            </p>
          )}
          {meta && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-accent/40" />
              <span className="text-[10px] uppercase tracking-[0.35em] text-muted">{meta}</span>
              <span className="h-px w-12 bg-accent/40" />
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

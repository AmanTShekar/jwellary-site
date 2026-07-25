import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { Reveal } from "@/components/reveal";

export default function AboutPage() {
  return (
    <>
      {/* Editorial header */}
      <section className="relative border-b border-border/30 py-32 text-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,169,97,0.07)_0%,transparent_65%)]" />
        <div className="relative mx-auto max-w-7xl px-6">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.45em] text-accent/80">Our Heritage</p>
            <h1 className="mt-6 text-6xl md:text-7xl lg:text-8xl font-display font-light leading-none">
              The <span className="italic text-accent">Maison</span>
            </h1>
            <p className="mt-8 max-w-xl mx-auto text-sm md:text-base text-foreground/60">
              Three decades of devotion to the art of fine jewellery.
            </p>
            <div className="mt-10 flex items-center justify-center gap-2">
              <span className="h-px w-12 bg-accent/40" />
              <span className="text-[10px] uppercase tracking-[0.35em] text-muted">Est. 1992</span>
              <span className="h-px w-12 bg-accent/40" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Story — editorial split */}
      <section className="py-32">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <Reveal>
              <p className="text-xs uppercase tracking-[0.4em] text-accent/80">Since 1992</p>
              <h2 className="mt-6 text-4xl md:text-5xl font-display font-light">A Legacy of Craft</h2>
              <div className="mt-7 space-y-5 text-foreground/65 leading-relaxed">
                <p>
                  LEVOR was founded in a small atelier in Geneva with a single belief:
                  jewellery is not just worn — it is lived. What began as one
                  goldsmith's passion has grown into an internationally recognized
                  house of luxury, trusted by collectors and connoisseurs worldwide.
                </p>
                <p>
                  Every piece we create passes through the hands of master artisans
                  who carry forward techniques refined over centuries — lost-wax
                  casting, micro-pavé setting, and hand-engraving — combined with
                  cutting-edge gemological science.
                </p>
              </div>
            </Reveal>
            <Reveal delay={2}>
              <div className="relative aspect-[3/4] overflow-hidden border border-border/40 gold-frame">
                <div
                  className="absolute inset-0 bg-cover bg-center duotone hover:filter-none transition-all duration-[1.2s]"
                  style={{
                    backgroundImage:
                      "url('https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=800&q=85')",
                  }}
                />
                <span className="pointer-events-none absolute inset-3 border border-accent/15" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-t border-border/30 py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="text-center mb-20">
            <p className="text-xs uppercase tracking-[0.4em] text-accent/80">What We Stand For</p>
            <h2 className="mt-6 text-5xl md:text-6xl font-display font-light">Our Values</h2>
          </Reveal>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                title: "Ethical Sourcing",
                desc: "Every diamond and gemstone is conflict-free and traceable to its origin. We work exclusively with mines that uphold the highest environmental and labor standards.",
              },
              {
                title: "Artisanal Excellence",
                desc: "Our goldsmiths average 18 years of experience. Each piece undergoes a minimum of 120 hours of handwork before it receives the LEVOR hallmark.",
              },
              {
                title: "Lifetime Care",
                desc: "Every LEVOR purchase includes complimentary cleaning, inspection, and maintenance for life. We stand behind every piece we create — forever.",
              },
            ].map((v, idx) => (
              <Reveal key={v.title} delay={((idx % 3) + 1) as 1 | 2 | 3}>
                <div className="h-full bg-surface/15 border border-border/40 p-10 gold-frame">
                  <span className="text-3xl font-serif italic text-accent/30">0{idx + 1}</span>
                  <h3 className="mt-4 text-2xl font-serif">{v.title}</h3>
                  <p className="mt-5 text-sm text-foreground/60 leading-relaxed">{v.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial quote */}
      <section className="relative h-[60vh] min-h-[420px] overflow-hidden">
        <div
          className="slow-pan absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=2400&q=85')",
          }}
        />
        <div className="absolute inset-0 bg-background/80 backdrop-blur-[3px]" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <Reveal>
            <Quote size={28} className="text-accent/40 mb-8 mx-auto" />
            <p className="max-w-2xl text-2xl md:text-3xl font-display italic text-foreground/80 leading-relaxed">
              We don't make jewellery. We make the moments
              people remember for the rest of their lives.
            </p>
            <p className="mt-8 text-xs uppercase tracking-[0.32em] text-accent">— Elena Moreau, Master Goldsmith</p>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 text-center">
        <div className="mx-auto max-w-xl px-6">
          <Reveal>
            <h2 className="text-4xl md:text-5xl font-display font-light">Experience LEVOR</h2>
            <p className="mt-6 text-foreground/60">Visit our boutique or commission a bespoke creation.</p>
            <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/book"
                className="group inline-flex items-center justify-center gap-2 border border-accent bg-accent px-10 py-4 text-xs uppercase tracking-[0.28em] text-background transition-all hover:bg-transparent hover:text-accent"
              >
                Book a Visit
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/custom"
                className="inline-flex items-center justify-center gap-2 border border-border px-10 py-4 text-xs uppercase tracking-[0.28em] text-foreground transition-all hover:border-accent hover:text-accent"
              >
                Custom Design
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
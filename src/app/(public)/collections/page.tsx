import Link from "next/link";
import { ArrowRight, SlidersHorizontal } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { ProductCardCarousel } from "@/components/product-card-carousel";
import { Reveal } from "@/components/reveal";

const products = [
  {
    name: "Aurelia Diamond Ring",
    price: 4200,
    material: "18K White Gold",
    edition: "1 of 1",
    images: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Solene Emerald Necklace",
    price: 8900,
    material: "18K Yellow Gold · Emerald",
    edition: "01 / 03",
    images: [
      "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Mira Sapphire Earrings",
    price: 3650,
    material: "Platinum · Blue Sapphire",
    edition: "1 of 1",
    images: [
      "https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Voltige Tennis Bracelet",
    price: 12500,
    material: "18K Rose Gold · Brilliant",
    edition: "Edition",
    images: [
      "https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Noor Solitaire Ring",
    price: 6400,
    material: "Platinum · D-Flawless",
    edition: "1 of 1",
    images: [
      "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Halo Pendant Necklace",
    price: 5800,
    material: "18K White Gold · Pavé",
    edition: "Edition",
    images: [
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Diamante Drop Earrings",
    price: 4150,
    material: "18K Yellow Gold",
    edition: "01 / 05",
    images: [
      "https://images.unsplash.com/photo-1535632787357-5a487c6b57e8?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Lumière Bangles",
    price: 7700,
    material: "18K Gold · Hand-Engraved",
    edition: "1 of 1",
    images: [
      "https://images.unsplash.com/photo-1611652022417-abc1f7c9c44?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Seana Pearl Choker",
    price: 5200,
    material: "South Sea Pearls · 18K",
    edition: "1 of 1",
    images: [
      "https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Reverso Cocktail Ring",
    price: 4900,
    material: "18K Rose Gold · Ruby",
    edition: "Edition",
    images: [
      "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Ondée Wave Earrings",
    price: 3400,
    material: "18K White Gold",
    edition: "01 / 08",
    images: [
      "https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=800&q=85",
    ],
  },
  {
    name: "Filigree Heirloom Ring",
    price: 6200,
    material: "Platinum · Cushion Cut",
    edition: "1 of 1",
    images: [
      "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=800&q=85",
    ],
  },
];

const filters = ["All", "Rings", "Necklaces", "Earrings", "Bracelets"];
const sorts = [
  { label: "Featured", value: "featured" },
  { label: "Newest", value: "newest" },
  { label: "Price ↑", value: "price-asc" },
  { label: "Price ↓", value: "price-desc" },
];

export default function CollectionsPage() {
  return (
    <>
      {/* Editorial header */}
      <section className="relative overflow-hidden border-b border-border/40 py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,169,97,0.07)_0%,transparent_65%)]" />
        <div className="relative mx-auto max-w-7xl px-6 text-center">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.4em] text-accent">The Collection</p>
            <h1 className="mt-6 text-6xl md:text-7xl lg:text-8xl font-display font-light leading-none">
              All <span className="italic text-accent">Pieces</span>
            </h1>
            <p className="mt-7 max-w-xl mx-auto text-sm md:text-base text-foreground/60 leading-relaxed">
              A curated catalogue of handcrafted fine jewellery. Each piece is
              forged by master artisans and certified for authenticity.
            </p>
            <div className="mt-10 flex items-center justify-center gap-2">
              <span className="h-px w-12 bg-accent/40" />
              <span className="text-[10px] uppercase tracking-[0.35em] text-muted">{products.length} Pieces</span>
              <span className="h-px w-12 bg-accent/40" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Filter / Sort bar */}
      <section className="sticky top-[121px] z-30 border-b border-border/40 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 py-5 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
            {filters.map((f, i) => (
              <button
                key={f}
                className={`text-[10px] uppercase tracking-[0.28em] whitespace-nowrap transition-colors ${
                  i === 0 ? "text-accent" : "text-foreground/50 hover:text-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-4">
            <SlidersHorizontal size={13} className="text-muted" />
            <span className="text-[10px] uppercase tracking-[0.28em] text-muted">Sort:</span>
            <select
              className="bg-transparent text-[10px] uppercase tracking-[0.28em] text-foreground/75 focus:outline-none cursor-pointer"
              defaultValue="featured"
            >
              {sorts.map((s) => (
                <option key={s.value} value={s.value} className="bg-surface text-foreground">{s.label}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Editorial grid — even, premium */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-7 lg:gap-8">
            {products.map((p, i) => {
              const delayValue = ((i % 4) + 1) as 1 | 2 | 3 | 4;
              const slug = p.name.toLowerCase().replace(/\s+/g, "-");

              return (
                <Reveal key={p.name} delay={delayValue} fullHeight>
                  <Link
                    href={`/collections/${slug}`}
                    className="group relative flex h-full flex-col overflow-hidden border border-border/40 bg-surface/15 transition-all duration-700 hover:border-accent/40 hover:bg-surface/30 hover:shadow-[0_8px_40px_-12px_rgba(201,169,97,0.18)]"
                  >
                    {/* Image — uniform aspect */}
                    <div className="relative aspect-[4/5] overflow-hidden bg-surface/40">
                      <ProductCardCarousel images={p.images} />
                      {/* Edition tag */}
                      <span className="absolute top-4 left-4 z-20 border border-accent/30 bg-background/50 px-2.5 py-1 text-[8px] uppercase tracking-[0.28em] text-accent backdrop-blur-sm">
                        {p.edition}
                      </span>
                      {/* Hover quick-view */}
                      <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-background/85 via-background/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                        <span className="mb-6 inline-flex items-center gap-2 border border-accent/50 bg-background/30 px-5 py-2.5 text-[9px] uppercase tracking-[0.32em] text-accent backdrop-blur-md">
                          View Piece
                          <ArrowRight size={10} className="transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>

                    {/* Meta — balanced, equal heights */}
                    <div className="flex flex-1 flex-col gap-1.5 px-6 py-6 text-center">
                      <p className="text-[8px] uppercase tracking-[0.32em] text-muted">{p.material}</p>
                      <h3 className="mt-1 text-base font-serif text-foreground transition-colors duration-300 group-hover:text-accent/90">
                        {p.name}
                      </h3>
                      <span className="mx-auto mt-3 h-px w-8 bg-border/60 transition-all duration-500 group-hover:w-12 group-hover:bg-accent/50" />
                      <p className="mt-auto pt-4 text-sm font-medium tracking-wide text-accent">{formatPrice(p.price)}</p>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>

          {/* Load more — refined */}
          <Reveal className="mt-24 text-center">
            <p className="text-[10px] uppercase tracking-[0.35em] text-muted">
              {products.length} of {products.length} pieces
            </p>
            <button className="group mt-8 inline-flex items-center gap-2 border border-accent px-10 py-4 text-xs uppercase tracking-[0.28em] text-accent transition-all hover:bg-accent hover:text-background">
              View All Pieces
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </button>
          </Reveal>
        </div>
      </section>

      {/* Concierge banner */}
      <section className="relative border-t border-border/40 py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(201,169,97,0.05)_0%,transparent_60%)]" />
        <Reveal className="relative mx-auto max-w-2xl px-6 text-center">
          <p className="text-[10px] uppercase tracking-[0.5em] text-accent/70">Concierge Service</p>
          <h2 className="mt-6 text-4xl md:text-5xl font-display font-light leading-tight">
            Searching for something <span className="italic text-accent">specific</span>?
          </h2>
          <p className="mt-6 text-sm md:text-base text-foreground/60 leading-relaxed">
            Our concierge will source or design a piece tailored to your vision.
          </p>
          <Link
            href="/custom"
            className="group mt-10 inline-flex items-center gap-2 border border-accent bg-accent px-10 py-4 text-xs uppercase tracking-[0.28em] text-background transition-all hover:bg-transparent hover:text-accent"
          >
            Begin a Commission
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </section>
    </>
  );
}
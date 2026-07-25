import Link from "next/link";
import { ArrowLeft, ArrowRight, Gem, Shield, Truck, Ruler, BadgeCheck, Star, Sparkles, CheckCircle, Quote } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { AddToCartSection } from "./add-to-cart";
import { ProductGallery } from "@/components/product-gallery";
import { ProductCardCarousel } from "@/components/product-card-carousel";
import { Reveal } from "@/components/reveal";

interface ProductData {
  name: string;
  price: number;
  material: string;
  images: string[];
  description: string;
  specs: { label: string; value: string }[];
  highlights?: string[];
}

const SPEC_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  metal: Gem, stone: Star, diamonds: Star, purity: BadgeCheck,
  certification: BadgeCheck, warranty: Shield, shipping: Truck,
  length: Ruler, chain: Ruler, setting: Sparkles, finish: Sparkles,
  design: Sparkles, cut: Star, clasp: Gem, pearls: Star,
};

function MakeSlug(name: string) {
  return name.toLowerCase().replace(/\s+/g, "-");
}

const STATIC_PRODUCTS: ProductData[] = [
  { name: "Aurelia Diamond Ring", price: 4200, material: "18K White Gold · 1.2ct Round Brilliant · Size 7", images: ["https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85"], description: "A masterpiece of minimalism. The Aurelia Solitaire features a 1.2-carat round brilliant diamond set in a classic four-prong 18K white gold band.", specs: [{ label: "Metal", value: "18K White Gold" }, { label: "Stone", value: "1.2ct Round Brilliant Diamond" }, { label: "Certification", value: "GIA Certified" }, { label: "Warranty", value: "Lifetime" }, { label: "Shipping", value: "Complimentary (3–5 days)" }], highlights: ["GIA Certified Diamond", "Handcrafted in 18K Gold", "Lifetime Warranty Included", "Complimentary Shipping"] },
  { name: "Solene Emerald Necklace", price: 8900, material: "18K Yellow Gold · 2.4ct Colombian Emerald · 18\" chain", images: ["https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=1200&q=85"], description: "A tribute to verdant elegance. The Solene pendant showcases a 2.4-carat Colombian emerald with vivid saturation.", specs: [{ label: "Metal", value: "18K Yellow Gold" }, { label: "Stone", value: "2.4ct Colombian Emerald" }, { label: "Chain", value: "18 inches" }, { label: "Certification", value: "GIA Certified" }, { label: "Warranty", value: "Lifetime" }], highlights: ["Colombian Emerald", "GIA Certified", "18K Yellow Gold", "Handmade Chain"] },
  { name: "Mira Sapphire Earrings", price: 3650, material: "Platinum · 1.8ct Blue Sapphire · Halo setting", images: ["https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=85"], description: "Timelessly luminous. Mira drop earrings feature two Ceylon sapphires of exceptional cornflower blue.", specs: [{ label: "Metal", value: "Platinum" }, { label: "Stone", value: "1.8ct Blue Sapphire" }, { label: "Setting", value: "Halo" }, { label: "Certification", value: "GIA Certified" }, { label: "Warranty", value: "Lifetime" }] },
  { name: "Voltige Tennis Bracelet", price: 12500, material: "18K Rose Gold · 5.6ct Brilliant · 18cm", images: ["https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85"], description: "An uninterrupted line of brilliance. Voltige holds 28 round brilliant diamonds in a shared-prong setting.", specs: [{ label: "Metal", value: "18K Rose Gold" }, { label: "Diamonds", value: "28 Round Brilliant (5.6ct)" }, { label: "Length", value: "18cm" }, { label: "Certification", value: "GIA Certified" }, { label: "Warranty", value: "Lifetime" }] },
  { name: "Noor Solitaire Ring", price: 6400, material: "Platinum · 1.5ct D-Flawless · Emerald cut", images: ["https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=1200&q=85"], description: "The pinnacle of purity. Noor features a D-flawless 1.5-carat emerald-cut diamond in a platinum cathedral setting.", specs: [{ label: "Metal", value: "Platinum" }, { label: "Stone", value: "1.5ct D-Flawless Emerald Cut" }, { label: "Setting", value: "Cathedral" }, { label: "Certification", value: "GIA Certified" }, { label: "Warranty", value: "Lifetime" }] },
  { name: "Halo Pendant Necklace", price: 5800, material: "18K White Gold · 1.0ct Center · 0.4ct Pavé", images: ["https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85"], description: "A constellation of light. The Halo pendant centers a 1-carat round brilliant within a circle of pavé-set diamonds.", specs: [{ label: "Metal", value: "18K White Gold" }, { label: "Center Stone", value: "1.0ct Round Brilliant" }, { label: "Pavé", value: "0.4ct Total" }, { label: "Chain", value: "18 inches" }, { label: "Certification", value: "GIA Certified" }, { label: "Warranty", value: "Lifetime" }] },
  { name: "Diamante Drop Earrings", price: 4150, material: "18K Yellow Gold · 1.6ct Total Diamond", images: ["https://images.unsplash.com/photo-1535632787357-5a487c6b57e8?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=1200&q=85"], description: "Exquisitely crafted drop earrings featuring a total of 1.6 carats of brilliant-cut diamonds set in polished 18K yellow gold.", specs: [{ label: "Metal", value: "18K Yellow Gold" }, { label: "Diamonds", value: "1.6ct Total" }, { label: "Cut", value: "Brilliant" }, { label: "Certification", value: "GIA Certified" }, { label: "Warranty", value: "Lifetime" }] },
  { name: "Lumière Bangles", price: 7700, material: "18K Gold · Hand-Engraved", images: ["https://images.unsplash.com/photo-1611652022417-abc1f7c9c44?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=85"], description: "A set of three hand-engraved bangles in 18K gold, each with an intricate filigree pattern inspired by Art Deco design.", specs: [{ label: "Metal", value: "18K Gold" }, { label: "Finish", value: "Hand-Engraved Filigree" }, { label: "Set", value: "3 Bangles" }, { label: "Style", value: "Art Deco" }, { label: "Warranty", value: "Lifetime" }] },
  { name: "Seana Pearl Choker", price: 5200, material: "South Sea Pearls · 18K Clasp", images: ["https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1200&q=85"], description: "A strand of perfectly matched South Sea pearls with a signature 18K gold clasp set with a single round diamond.", specs: [{ label: "Pearls", value: "South Sea" }, { label: "Clasp", value: "18K Gold with Diamond" }, { label: "Length", value: "16 inches (Choker)" }, { label: "Certification", value: "Authenticated" }, { label: "Warranty", value: "Lifetime" }] },
  { name: "Reverso Cocktail Ring", price: 4900, material: "18K Rose Gold · Ruby Center", images: ["https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85"], description: "A bold cocktail ring with a 1.8-carat ruby at its center, flanked by tapered baguette diamonds in rose gold.", specs: [{ label: "Metal", value: "18K Rose Gold" }, { label: "Center Stone", value: "1.8ct Ruby" }, { label: "Side Stones", value: "Tapered Baguette Diamonds" }, { label: "Certification", value: "GIA Certified" }, { label: "Warranty", value: "Lifetime" }] },
  { name: "Ondée Wave Earrings", price: 3400, material: "18K White Gold · Flowing Design", images: ["https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1535632787357-5a487c6b57e8?auto=format&fit=crop&w=1200&q=85"], description: "Fluid wave-shaped earrings in 18K white gold, set with meandering pavé diamonds that catch light from every angle.", specs: [{ label: "Metal", value: "18K White Gold" }, { label: "Diamonds", value: "Pavé Set" }, { label: "Design", value: "Wave / Flowing" }, { label: "Warranty", value: "Lifetime" }] },
  { name: "Filigree Heirloom Ring", price: 6200, material: "Platinum · Cushion Cut Diamond", images: ["https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=85", "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=85"], description: "An heirloom-quality ring with a cushion-cut diamond in a platinum filigree setting, handcrafted by master artisans.", specs: [{ label: "Metal", value: "Platinum" }, { label: "Stone", value: "Cushion Cut Diamond" }, { label: "Setting", value: "Filigree" }, { label: "Certification", value: "GIA Certified" }, { label: "Warranty", value: "Lifetime" }] },
];

const faqs = [
  { q: "Is the piece GIA certified?", a: "Yes — every diamond and coloured gemstone over 1 carat arrives with a GIA report. Smaller stones are authenticated by our master gemmologists." },
  { q: "What is the warranty?", a: "All LEVOR pieces carry a lifetime warranty covering craftsmanship defects. Wear-and-tear and impact damage are repaired at a nominal fee." },
  { q: "How is shipping handled?", a: "We ship fully insured via DHL Express, complimentary worldwide. Delivery arrives in 3–5 business days in a handcrafted LEVOR chest." },
  { q: "Can I resize after purchase?", a: "Yes — one complimentary resize is included with every ring purchase within 60 days. Bespoke sizes available on request." },
];

function CompleteTheLook({ currentName }: { currentName: string }) {
  const related = STATIC_PRODUCTS.filter((p) => p.name !== currentName).slice(0, 3);
  return (
    <section className="border-t border-border/40 py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="mb-16 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-accent/80">Curated Pairings</p>
          <h2 className="mt-6 text-4xl md:text-5xl font-display font-light">Complete the Look</h2>
        </Reveal>
        <div className="grid gap-8 md:grid-cols-3">
          {related.map((p, idx) => (
            <Reveal key={p.name} delay={((idx % 3) + 1) as 1 | 2 | 3}>
              <Link
                href={`/collections/${MakeSlug(p.name)}`}
                className="group flex flex-col border border-border/40 bg-surface/15 gold-frame overflow-hidden transition-colors hover:bg-surface/30"
              >
                <ProductCardCarousel images={p.images} />
                <div className="flex flex-1 flex-col gap-2 p-6">
                  <p className="text-[9px] uppercase tracking-[0.28em] text-muted">{p.material}</p>
                  <h3 className="text-base font-serif text-foreground group-hover:text-accent/90 transition-colors">{p.name}</h3>
                  <p className="mt-auto pt-3 text-sm text-accent">{formatPrice(p.price)}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqAccordion() {
  return (
    <section className="border-t border-border/40 py-24">
      <div className="mx-auto max-w-2xl px-6">
        <Reveal className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.4em] text-accent/80">The Details</p>
          <h2 className="mt-6 text-4xl md:text-5xl font-display font-light">Questions</h2>
        </Reveal>
        <div className="space-y-px border-t border-border/40">
          {faqs.map((f, i) => (
            <details key={i} className="group border-b border-border/40">
              <summary className="flex cursor-pointer items-center justify-between py-6 list-none">
                <span className="text-base font-serif text-foreground pr-6">{f.q}</span>
                <span className="relative h-3 w-3 shrink-0">
                  <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-accent" />
                  <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-accent transition-transform duration-300 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="pb-6 text-sm text-foreground/65 leading-relaxed pr-12">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = STATIC_PRODUCTS.find((p) => MakeSlug(p.name) === slug);

  if (!product) {
    return (
      <section className="py-32 text-center">
        <p className="text-2xl font-display text-foreground/60">Piece not found</p>
        <Link href="/collections" className="mt-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-accent luxe-link">
          <ArrowLeft size={14} /> Back to Collections
        </Link>
      </section>
    );
  }

  return (
    <>
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {/* Breadcrumb */}
          <Reveal className="mb-12">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-foreground/55 hover:text-accent transition-colors"
            >
              <ArrowLeft size={13} /> Collections
            </Link>
          </Reveal>

          <div className="grid gap-14 lg:grid-cols-2 items-start">
            {/* Gallery */}
            <Reveal>
              <ProductGallery images={product.images} name={product.name} />
            </Reveal>

            {/* Details */}
            <Reveal delay={2} className="lg:pl-8">
              <div className="flex flex-col gap-7">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.32em] text-muted">{product.material}</p>
                  <h1 className="mt-6 text-4xl md:text-5xl lg:text-6xl font-display font-light leading-[1.05]">{product.name}</h1>
                  <p className="mt-8 text-3xl font-serif text-accent">{formatPrice(product.price)}</p>
                </div>

                {/* Scarcity pill */}
                <div className="inline-flex w-fit items-center gap-2 border border-accent/30 bg-accent/[0.04] px-4 py-2 text-[10px] uppercase tracking-[0.26em] text-accent/85">
                  <span className="h-1 w-1 bg-accent animate-pulse" />
                  1 of 1 · Made to order in 4–6 weeks
                </div>

                {/* Highlights */}
                {product.highlights && product.highlights.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {product.highlights.map((h, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 border border-border/40 bg-surface/20 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-foreground/75">
                        <CheckCircle size={11} className="text-accent" />
                        {h}
                      </span>
                    ))}
                  </div>
                )}

                {/* Description */}
                <p className="text-base md:text-lg text-foreground/70 leading-relaxed font-light">{product.description}</p>

                {/* Specs */}
                {product.specs && product.specs.length > 0 && (
                  <div className="border-y border-border/30 py-7 grid grid-cols-2 gap-y-4 gap-x-8">
                    {product.specs.map((s) => {
                      const key = s.label.toLowerCase();
                      const Icon = Object.entries(SPEC_ICONS).find(([k]) => key.includes(k))?.[1] ?? Gem;
                      return (
                        <div key={s.label} className="flex items-start gap-3">
                          <Icon size={14} className="text-accent/60 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-[9px] uppercase tracking-[0.28em] text-muted">{s.label}</p>
                            <p className="mt-1 text-sm text-foreground">{s.value}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* CTA */}
                <AddToCartSection product={{ ...product, img: product.images[0] ?? "" }} />

                {/* Editorial quote */}
                <div className="mt-2 border-t border-border/30 pt-7 flex items-start gap-4">
                  <Quote size={20} className="text-accent/40 shrink-0 mt-1" />
                  <p className="text-sm italic font-display text-foreground/65 leading-relaxed">
                    "A piece that whispers rather than shouts — the kind of
                    quiet elegance that outlives trend." <span className="text-muted not-italic">— The Maison</span>
                  </p>
                </div>

                {/* Concierge link */}
                <Link
                  href="/custom"
                  className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-foreground/60 hover:text-accent transition-colors mt-2"
                >
                  Need a custom adjustment?
                  <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Complete the look */}
      <CompleteTheLook currentName={product.name} />

      {/* FAQ */}
      <FaqAccordion />
    </>
  );
}
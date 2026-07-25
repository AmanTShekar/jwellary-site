import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { ArrowRight, ArrowUpRight, Quote, Gem, Ruler, Wrench, Gift } from "lucide-react";
import { ContactForm, ContactInfo } from "@/components/forms/contact-form";
import { ProductCardCarousel } from "@/components/product-card-carousel";
import { Reveal } from "@/components/reveal";
import { GoldRateSection } from "@/components/gold-rate-section";

const featuredProducts = [
  {
    name: "Aurelia Diamond Ring",
    price: 4200,
    material: "18K White Gold",
    edition: "1 of 1",
    images: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=800&q=85",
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
];

const categories = [
  { name: "Necklaces", count: 24, href: "/collections?cat=necklaces", img: "https://images.unsplash.com/photo-1599643478518-78c4105542c8?auto=format&fit=crop&w=800&q=85" },
  { name: "Rings", count: 38, href: "/collections?cat=rings", img: "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=800&q=85" },
  { name: "Earrings", count: 19, href: "/collections?cat=earrings", img: "https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=800&q=85" },
  { name: "Bracelets", count: 16, href: "/collections?cat=bracelets", img: "https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=800&q=85" },
];

const processSteps = [
  { icon: Gem, step: "01", title: "Consult", desc: "Share your vision in a private consultation — we listen, sketch, and envision your piece." },
  { icon: Ruler, step: "02", title: "Design", desc: "Our designers draft detailed renderings and source the finest stones and metals for your approval." },
  { icon: Wrench, step: "03", title: "Create", desc: "Master goldsmiths hand-forge your piece using centuries-old techniques with modern precision." },
  { icon: Gift, step: "04", title: "Deliver", desc: "Your finished heirloom arrives in a handcrafted LEVOR chest with certification and care kit." },
];

const galleryImages = [
  "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=600&q=85",
  "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=600&q=85",
  "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=600&q=85",
  "https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=600&q=85",
  "https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=600&q=85",
  "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=85",
];

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section className="relative h-[95vh] min-h-[700px] overflow-hidden">
        <div className="absolute inset-0">
          <div
            className="ken-burns absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=2400&q=85')",
            }}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/30 to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_25%,rgba(201,169,97,0.10)_0%,transparent_55%)]" />

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="mb-4 inline-block border-x border-accent/30 px-6 py-1 text-[10px] uppercase tracking-[0.5em] text-accent animate-fade-up">
            Welcome to LEVOR
          </p>
          <h1 className="font-display mt-4 max-w-5xl text-6xl md:text-8xl lg:text-[6.5rem] font-light leading-[1.02] animate-fade-up">
            Elevating
            <br />
            <span className="text-accent italic">Boutique</span> Luxury
          </h1>
          <p className="mt-9 max-w-xl text-sm md:text-base text-foreground/65 leading-relaxed tracking-wide animate-fade-up" style={{ animationDelay: "0.15s" }}>
            Discover timeless jewellery crafted with precision. Each piece tells
            a story of artistry, heritage, and refined taste.
          </p>
          <div className="mt-14 flex flex-col sm:flex-row gap-3 animate-fade-up" style={{ animationDelay: "0.3s" }}>
            <Link
              href="/collections"
              className="group inline-flex items-center justify-center gap-2 border border-accent bg-accent px-10 py-4.5 text-xs uppercase tracking-[0.28em] text-background font-medium transition-all hover:bg-transparent hover:text-accent hover:shadow-[0_0_40px_rgba(201,169,97,0.2)]"
            >
              Explore Collections
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/custom"
              className="inline-flex items-center justify-center border border-foreground/25 px-10 py-4.5 text-xs uppercase tracking-[0.28em] text-foreground/80 transition-all hover:border-accent hover:text-accent hover:shadow-[0_0_30px_rgba(201,169,97,0.08)]"
            >
              Bespoke Design
            </Link>
          </div>
          <div className="mt-20 text-center animate-fade-up" style={{ animationDelay: "0.45s" }}>
            <p className="text-[10px] uppercase tracking-[0.4em] text-foreground/30">Scroll to discover</p>
            <div className="mt-3 mx-auto h-12 w-[1px] bg-gradient-to-b from-accent/60 to-transparent" />
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="border-y border-border/30 py-14 bg-background-2/40">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4 text-center">
            {[
              { label: "Handcrafted", sub: "Artisan Made" },
              { label: "GIA Certified", sub: "Authenticated" },
              { label: "Tailored", sub: "Bespoke Design" },
              { label: "Lifetime", sub: "Warranty Included" },
            ].map((item) => (
              <Reveal key={item.label} className="text-center">
                <p className="font-display text-2xl md:text-3xl italic text-accent">{item.label}</p>
                <p className="mt-2.5 text-[9px] uppercase tracking-[0.4em] text-muted">{item.sub}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* GOLD RATES — live pricing + historical chart */}
      <GoldRateSection />

      {/* FEATURED PRODUCTS */}
      <section className="py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="flex items-end justify-between mb-20">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-accent/80">Signature Pieces</p>
              <h2 className="mt-6 text-5xl md:text-6xl lg:text-7xl font-display font-light leading-none">Featured Collection</h2>
              <p className="mt-4 text-sm text-foreground/50">Handpicked highlights from our latest arrivals.</p>
            </div>
            <Link
              href="/collections"
              className="group hidden md:inline-flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-foreground/60 luxe-link hover:text-accent"
            >
              View All
              <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>

          <div className="grid gap-8 sm:gap-10 lg:grid-cols-4">
            {featuredProducts.map((p, idx) => (
              <Reveal key={p.name} delay={((idx % 4) + 1) as 1 | 2 | 3 | 4}>
                <Link
                  href={`/collections/${p.name.toLowerCase().replace(/\s+/g, "-")}`}
                  className="group relative flex flex-col overflow-hidden bg-surface/20 gold-frame transition-colors duration-700 hover:bg-surface/40"
                >
                  <ProductCardCarousel images={p.images} />
                  <span className="absolute top-4 right-4 text-[9px] uppercase tracking-[0.24em] text-accent/70 mix-blend-difference">
                    {p.edition}
                  </span>
                  <div className="flex flex-1 flex-col gap-2 p-7">
                    <p className="text-[9px] uppercase tracking-[0.3em] text-muted">{p.material}</p>
                    <h3 className="text-lg font-serif text-foreground group-hover:text-accent/90 transition-colors">{p.name}</h3>
                    <p className="mt-auto pt-4 text-base text-accent">{formatPrice(p.price)}</p>
                    <span className="mt-4 text-[10px] uppercase tracking-[0.28em] text-foreground/0 group-hover:text-accent luxe-underline pb-1 transition-colors">
                      View Piece
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          <div className="mt-14 md:hidden text-center">
            <Link href="/collections" className="inline-flex items-center gap-2 border border-accent px-8 py-4 text-xs uppercase tracking-[0.24em] text-accent">
              View All <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ATELIER BANNER — editorial split */}
      <section className="relative h-[75vh] min-h-[560px] overflow-hidden">
        <div
          className="slow-pan absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=2400&q=85')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />

        <div className="relative z-10 flex h-full items-center px-6 lg:px-20">
          <Reveal className="max-w-xl">
            <p className="text-[10px] uppercase tracking-[0.5em] text-accent">The LEVOR Atelier</p>
            <h2 className="mt-6 text-5xl md:text-7xl font-display font-light leading-[1.05]">
              Where Heritage
              <br />
              <span className="text-accent italic">Meets</span> Craft
            </h2>
            <p className="mt-8 max-w-md text-sm md:text-base text-foreground/70 leading-relaxed">
              From hand-selected gemstones to the final polish, each piece is
              born from devotion to detail and timeless elegance.
            </p>
            <Link
              href="/custom"
              className="group mt-12 inline-flex items-center gap-2 border border-accent px-10 py-4 text-xs uppercase tracking-[0.28em] text-accent backdrop-blur-md transition-all hover:bg-accent hover:text-background"
            >
              Commission a Piece
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* CATEGORIES — editorial asymmetric */}
      <section className="py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="text-center mb-20">
            <p className="text-xs uppercase tracking-[0.4em] text-accent/80">Curated Selection</p>
            <h2 className="mt-6 text-5xl md:text-6xl font-display font-light">Shop by Category</h2>
            <p className="mt-4 text-sm text-foreground/50">Find exactly what speaks to you.</p>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-4">
            {categories.map((cat, idx) => (
              <Reveal key={cat.name} delay={((idx % 4) + 1) as 1 | 2 | 3 | 4} fullHeight>
                <Link
                  href={cat.href}
                  className={`group relative block overflow-hidden bg-surface/20 gold-frame ${idx % 2 === 0 ? "aspect-[3/4]" : "aspect-[3/4] md:mt-10"} h-full`}
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-[1.6s] ease-out group-hover:scale-110 duotone group-hover:filter-none"
                    style={{ backgroundImage: `url('${cat.img}')` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent transition-colors duration-500 group-hover:from-background/55" />
                  <div className="absolute bottom-0 left-0 right-0 p-7 text-center">
                    <h3 className="text-2xl md:text-3xl font-serif text-foreground">{cat.name}</h3>
                    <p className="mt-2 text-[10px] uppercase tracking-[0.4em] text-foreground/60">{cat.count} Pieces</p>
                    <p className="mt-4 text-[10px] uppercase tracking-[0.32em] text-accent opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                      Explore →
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* STORY — editorial split */}
      <section className="relative h-screen min-h-[680px] overflow-hidden">
        <div
          className="slow-pan absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=2400&q=85')",
          }}
        />
        <div className="absolute inset-0 bg-background/75 backdrop-blur-[3px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(201,169,97,0.07)_0%,transparent_70%)]" />

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.4em] text-accent/80">Our Story</p>
            <h2 className="mt-6 max-w-3xl text-5xl md:text-7xl font-display font-light leading-tight">
              Crafted with <span className="italic text-accent">Intention</span>
            </h2>
            <p className="mt-8 max-w-2xl text-base md:text-lg text-foreground/70 leading-relaxed">
              At LEVOR, we believe jewellery is more than adornment — it is a
              reflection of identity, memory, and love. For over three decades,
              our master artisans have transformed the finest materials into
              heirlooms that span generations.
            </p>
            <Link
              href="/about"
              className="group mt-14 inline-flex items-center gap-2 border border-accent px-10 py-4 text-xs uppercase tracking-[0.28em] text-accent backdrop-blur-md transition-all hover:bg-accent hover:text-background"
            >
              Read More
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* PROCESS */}
      <section className="py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="text-center mb-24">
            <p className="text-xs uppercase tracking-[0.4em] text-accent/80">Our Craft</p>
            <h2 className="mt-6 text-5xl md:text-6xl font-display font-light">The Bespoke Process</h2>
            <p className="mt-4 text-sm text-foreground/50">From vision to heirloom — four steps to your perfect piece.</p>
          </Reveal>
          <div className="grid gap-8 md:grid-cols-4">
            {processSteps.map((p, idx) => (
              <Reveal key={p.step} delay={((idx % 4) + 1) as 1 | 2 | 3 | 4}>
                <div className="relative h-full bg-surface/20 p-10 text-center border border-border/40 gold-frame group">
                  <p.icon size={24} className="mx-auto text-accent/50 group-hover:text-accent transition-colors" />
                  <p className="mt-6 text-5xl font-serif text-accent/15 group-hover:text-accent/30 transition-colors">{p.step}</p>
                  <h3 className="mt-4 text-2xl font-serif">{p.title}</h3>
                  <p className="mt-5 text-sm text-foreground/55 leading-relaxed">{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-t border-border/30 py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="text-center mb-20">
            <p className="text-xs uppercase tracking-[0.4em] text-accent/80">Client Stories</p>
            <h2 className="mt-6 text-5xl md:text-6xl font-display font-light">What Our Clients Say</h2>
          </Reveal>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { name: "Sophia R.", text: "LEVOR designed my engagement ring with such care — it exceeded every expectation. The craftsmanship is breathtaking.", role: "Couture Edition" },
              { name: "James & Elena", text: "We've returned three times now. Each piece feels like it was made just for us — because it truly was.", role: "Wedding Collection" },
              { name: "Victoria D.", text: "The bespoke necklace they created from my grandmother's diamonds is now our family's most treasured heirloom.", role: "Heirloom Restoration" },
            ].map((t, idx) => (
              <Reveal key={t.name} delay={((idx % 3) + 1) as 1 | 2 | 3}>
                <div className="h-full bg-surface/20 border border-border/40 p-10 flex flex-col">
                  <Quote size={26} className="text-accent/30 mb-6" />
                  <p className="text-base text-foreground/70 leading-relaxed italic font-display flex-1">{t.text}</p>
                  <div className="mt-8 border-t border-border/30 pt-6">
                    <p className="text-lg font-serif text-foreground">{t.name}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-muted">{t.role}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="flex items-end justify-between mb-20">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-accent/80">@LEVORJEWELLERY</p>
              <h2 className="mt-6 text-5xl md:text-6xl font-display font-light">On Instagram</h2>
              <p className="mt-4 text-sm text-foreground/50">Follow us for behind-the-scenes and new arrivals.</p>
            </div>
            <a
              href="https://instagram.com/levorjewellery"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-foreground/60 luxe-link hover:text-accent"
            >
              Follow @levor <ArrowUpRight size={14} />
            </a>
          </Reveal>
          <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            {galleryImages.map((src, i) => (
              <Reveal key={i} delay={(((i % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6)}>
                <div className="group relative aspect-square overflow-hidden bg-surface/10 gold-frame">
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-[1.4s] ease-out group-hover:scale-110 duotone group-hover:filter-none"
                    style={{ backgroundImage: `url('${src}')` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-background/0 transition-colors duration-300 group-hover:bg-background/65">
                    <span className="text-[10px] uppercase tracking-[0.32em] text-accent opacity-0 scale-90 transition-all duration-300 group-hover:opacity-100 group-hover:scale-100">
                      @levor
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="border-t border-border/30 py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="text-center mb-20">
            <p className="text-xs uppercase tracking-[0.4em] text-accent/80">Get In Touch</p>
            <h2 className="mt-6 text-5xl md:text-6xl font-display font-light">Contact Us</h2>
            <p className="mt-4 text-sm text-foreground/50 max-w-xl mx-auto">
              Enquire about a bespoke piece, book a consultation, or simply ask.
            </p>
          </Reveal>
          <Reveal className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 border border-border/40 bg-surface/10 p-10">
              <ContactForm variant="inline" />
            </div>
            <ContactInfo />
          </Reveal>
        </div>
      </section>
    </>
  );
}
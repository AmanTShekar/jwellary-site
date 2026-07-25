import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Curated luxury jewellery photography (Unsplash pro, jewellery-specific)
const products = [
  {
    slug: "aurelia-diamond-ring",
    name: "Aurelia Diamond Ring",
    price: 4200,
    material: "18K White Gold · 1.2ct Round Brilliant",
    collectionSlug: "signature",
    description:
      "A masterpiece of minimalism. The Aurelia Solitaire features a 1.2-carat round brilliant diamond set in a classic four-prong 18K white gold band. Hand-forged by master goldsmiths over 120 hours, it carries the LEVOR hallmark and arrives in a handcrafted chest with GIA certification.",
    images: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "18K White Gold" },
      { label: "Stone", value: "1.2ct Round Brilliant Diamond" },
      { label: "Setting", value: "Four-Prong Cathedral" },
      { label: "Certification", value: "GIA Certified" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["GIA Certified Diamond", "Handcrafted in 18K Gold", "Lifetime Warranty", "Complimentary Shipping"],
  },
  {
    slug: "solene-emerald-necklace",
    name: "Solene Emerald Necklace",
    price: 8900,
    material: "18K Yellow Gold · 2.4ct Colombian Emerald",
    collectionSlug: "signature",
    description:
      "A tribute to verdant elegance. The Solene pendant showcases a 2.4-carat Colombian emerald of vivid saturation, suspended from a hand-made 18-inch 18K yellow gold chain. Each emerald is ethically sourced and accompanied by a GIA report.",
    images: [
      "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "18K Yellow Gold" },
      { label: "Stone", value: "2.4ct Colombian Emerald" },
      { label: "Chain", value: "18 inches" },
      { label: "Certification", value: "GIA Certified" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["Colombian Emerald", "GIA Certified", "18K Yellow Gold", "Handmade Chain"],
  },
  {
    slug: "mira-sapphire-earrings",
    name: "Mira Sapphire Earrings",
    price: 3650,
    material: "Platinum · 1.8ct Blue Sapphire",
    collectionSlug: "signature",
    description:
      "Timelessly luminous. Mira drop earrings feature two Ceylon sapphires of exceptional cornflower blue, embraced by a halo of brilliant-cut diamonds in a platinum setting. Secured with a bespoke lever-back clasp.",
    images: [
      "https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1535632787357-5a487c6b57e8?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "Platinum 950" },
      { label: "Stone", value: "1.8ct Blue Sapphire (Ceylon)" },
      { label: "Setting", value: "Halo with Diamond Pavé" },
      { label: "Certification", value: "GIA Certified" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["Ceylon Sapphire", "Diamond Halo", "Platinum 950", "GIA Certified"],
  },
  {
    slug: "voltige-tennis-bracelet",
    name: "Voltige Tennis Bracelet",
    price: 12500,
    material: "18K Rose Gold · 5.6ct Brilliant",
    collectionSlug: "signature",
    description:
      "An uninterrupted line of brilliance. Voltige holds 28 round brilliant diamonds in a shared-prong 18K rose gold setting. Each stone is hand-selected for matching fire and clarity, totalling 5.6 carats.",
    images: [
      "https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "18K Rose Gold" },
      { label: "Diamonds", value: "28 Round Brilliant (5.6ct)" },
      { label: "Length", value: "18 cm" },
      { label: "Certification", value: "GIA Certified" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["5.6ct Total", "28 Diamonds", "Shared-Prong", "GIA Certified"],
  },
  {
    slug: "noor-solitaire-ring",
    name: "Noor Solitaire Ring",
    price: 6400,
    material: "Platinum · 1.5ct D-Flawless Emerald Cut",
    collectionSlug: "wedding",
    description:
      "The pinnacle of purity. Noor features a D-flawless 1.5-carat emerald-cut diamond in a platinum cathedral setting. An heirloom for the moments that matter most.",
    images: [
      "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "Platinum 950" },
      { label: "Stone", value: "1.5ct D-Flawless Emerald Cut" },
      { label: "Setting", value: "Cathedral" },
      { label: "Certification", value: "GIA Certified" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["D-Flawless", "Emerald Cut", "Platinum", "GIA Certified"],
  },
  {
    slug: "halo-pendant-necklace",
    name: "Halo Pendant Necklace",
    price: 5800,
    material: "18K White Gold · 1.0ct Center · Pavé Halo",
    collectionSlug: "everyday",
    description:
      "A constellation of light. The Halo pendant centers a 1-carat round brilliant within a circle of pavé-set diamonds. Suspended on an 18-inch 18K white gold chain.",
    images: [
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "18K White Gold" },
      { label: "Center Stone", value: "1.0ct Round Brilliant" },
      { label: "Pavé", value: "0.4ct Total" },
      { label: "Chain", value: "18 inches" },
      { label: "Certification", value: "GIA Certified" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["1ct Center", "Pavé Halo", "18K White Gold", "GIA Certified"],
  },
  {
    slug: "diamante-drop-earrings",
    name: "Diamante Drop Earrings",
    price: 4150,
    material: "18K Yellow Gold · 1.6ct Total Diamond",
    collectionSlug: "everyday",
    description:
      "Exquisitely crafted drop earrings featuring a total of 1.6 carats of brilliant-cut diamonds set in polished 18K yellow gold. A graceful sweep of light for the most discerning evening.",
    images: [
      "https://images.unsplash.com/photo-1535632787357-5a487c6b57e8?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "18K Yellow Gold" },
      { label: "Diamonds", value: "1.6ct Total" },
      { label: "Cut", value: "Brilliant" },
      { label: "Certification", value: "GIA Certified" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["1.6ct Total", "Brilliant Cut", "18K Yellow Gold", "GIA Certified"],
  },
  {
    slug: "lumiere-bangles",
    name: "Lumière Bangles",
    price: 7700,
    material: "18K Gold · Hand-Engraved",
    collectionSlug: "signature",
    description:
      "A set of three hand-engraved bangles in 18K gold, each with an intricate filigree pattern inspired by Art Deco design. Stackable or worn alone — quiet luxury, signed LEVOR.",
    images: [
      "https://images.unsplash.com/photo-1611652022417-abc1f7c9c44?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "18K Gold" },
      { label: "Finish", value: "Hand-Engraved Filigree" },
      { label: "Set", value: "3 Bangles" },
      { label: "Style", value: "Art Deco" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["Set of 3", "Art Deco", "Hand-Engraved", "18K Gold"],
  },
  {
    slug: "seana-pearl-choker",
    name: "Seana Pearl Choker",
    price: 5200,
    material: "South Sea Pearls · 18K Clasp",
    collectionSlug: "signature",
    description:
      "A strand of perfectly matched South Sea pearls with a signature 18K gold clasp set with a single round diamond. Pearls are graded AAA for lustre and surface quality.",
    images: [
      "https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Pearls", value: "South Sea AAA" },
      { label: "Clasp", value: "18K Gold with Diamond" },
      { label: "Length", value: "16 inches (Choker)" },
      { label: "Certification", value: "Authenticated" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["South Sea Pearls", "AAA Grade", "18K Gold Clasp", "Lifetime Warranty"],
  },
  {
    slug: "reverso-cocktail-ring",
    name: "Reverso Cocktail Ring",
    price: 4900,
    material: "18K Rose Gold · 1.8ct Ruby",
    collectionSlug: "signature",
    description:
      "A bold cocktail ring with a 1.8-carat ruby at its center, flanked by tapered baguette diamonds in 18K rose gold. Inspired by 1940s high-jewellery cocktail designs.",
    images: [
      "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "18K Rose Gold" },
      { label: "Center Stone", value: "1.8ct Ruby" },
      { label: "Side Stones", value: "Tapered Baguette Diamonds" },
      { label: "Certification", value: "GIA Certified" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["1.8ct Ruby", "Tapered Baguettes", "18K Rose Gold", "GIA Certified"],
  },
  {
    slug: "ondee-wave-earrings",
    name: "Ondée Wave Earrings",
    price: 3400,
    material: "18K White Gold · Pavé",
    collectionSlug: "everyday",
    description:
      "Fluid wave-shaped earrings in 18K white gold, set with meandering pavé diamonds that catch light from every angle. A modern architectural silhouette.",
    images: [
      "https://images.unsplash.com/photo-1612203985729-70726954388c?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1535632787357-5a487c6b57e8?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "18K White Gold" },
      { label: "Diamonds", value: "Pavé Set" },
      { label: "Design", value: "Wave / Flowing" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["Pavé Diamonds", "Sculptural Design", "18K White Gold", "Lifetime Warranty"],
  },
  {
    slug: "filigree-heirloom-ring",
    name: "Filigree Heirloom Ring",
    price: 6200,
    material: "Platinum · Cushion Cut Diamond",
    collectionSlug: "wedding",
    description:
      "An heirloom-quality ring with a cushion-cut diamond in a platinum filigree setting, handcrafted by master artisans. A piece designed to span generations.",
    images: [
      "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=1200&q=85",
    ],
    specs: [
      { label: "Metal", value: "Platinum 950" },
      { label: "Stone", value: "Cushion Cut Diamond" },
      { label: "Setting", value: "Filigree" },
      { label: "Certification", value: "GIA Certified" },
      { label: "Warranty", value: "Lifetime" },
    ],
    highlights: ["Cushion Cut", "Platinum Filigree", "GIA Certified", "Heirloom Quality"],
  },
];

async function main() {
  console.log("Re-seeding product images + specs...");
  for (const p of products) {
    const col = await prisma.collection.findUnique({ where: { slug: p.collectionSlug } });
    if (!col) {
      console.warn(`Collection "${p.collectionSlug}" not found — skipping ${p.slug}`);
      continue;
    }
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        price: p.price,
        material: p.material,
        description: p.description,
        images: p.images,
        specs: p.specs,
        highlights: p.highlights,
        collectionId: col.id,
      },
      create: {
        name: p.name,
        slug: p.slug,
        price: p.price,
        material: p.material,
        description: p.description,
        images: p.images,
        specs: p.specs,
        highlights: p.highlights,
        collectionId: col.id,
      },
    });
    console.log(`✓ ${p.slug} — ${p.images.length} images`);
  }
  console.log("Done.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
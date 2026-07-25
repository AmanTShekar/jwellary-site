import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") {
    console.log("Seed skipped — NODE_ENV is production");
    return;
  }

  const pwd = process.env.SEED_ADMIN_PASSWORD ?? "admin1234";
  if (!process.env.SEED_ADMIN_PASSWORD) {
    console.warn("WARNING: using default admin password — set SEED_ADMIN_PASSWORD in .env");
  }

  // Admin user
  const adminPassword = await bcrypt.hash(pwd, 12);
  await prisma.user.upsert({
    where: { email: "admin@levor.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@levor.com",
      password: adminPassword,
      role: "ADMIN",
      phone: "+1 000 000 000",
    },
  });

  const upwd = process.env.SEED_USER_PASSWORD ?? "user1234";
  // Sample user
  const userPassword = await bcrypt.hash(upwd, 12);
  await prisma.user.upsert({
    where: { email: "user@levor.com" },
    update: {},
    create: {
      name: "Jane Doe",
      email: "user@levor.com",
      password: userPassword,
      role: "USER",
      phone: "+1 234 567 890",
    },
  });

  // Collections
  const collections = [
    { name: "Signature", slug: "signature", description: "Our flagship collection — timeless icons." },
    { name: "Wedding", slug: "wedding", description: "For the moments that matter most." },
    { name: "Everyday", slug: "everyday", description: "Effortless luxury for daily wear." },
  ];

  for (const c of collections) {
    await prisma.collection.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }

  const created = await prisma.collection.findUnique({ where: { slug: "signature" } });

  // Products
  const products = [
    { name: "Aurelia Diamond Ring", slug: "aurelia-diamond-ring", price: 4200, material: "18K White Gold · 1.2ct", collectionSlug: "signature", images: ["https://images.unsplash.com/photo-1605100804763-247f67b3557a?auto=format&fit=crop&w=800&q=85", "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=800&q=85"], specs: [{ label: "Metal", value: "18K White Gold" }, { label: "Stone", value: "1.2ct Round Brilliant Diamond" }, { label: "Certification", value: "GIA Certified" }, { label: "Warranty", value: "Lifetime" }], highlights: ["GIA Certified", "Handcrafted", "Lifetime Warranty"] },
    { name: "Solene Emerald Necklace", slug: "solene-emerald-necklace", price: 8900, material: "18K Yellow Gold · Emerald", collectionSlug: "signature", images: ["https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=800&q=85", "https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=800&q=85"], specs: [{ label: "Metal", value: "18K Yellow Gold" }, { label: "Stone", value: "2.4ct Colombian Emerald" }, { label: "Certification", value: "GIA Certified" }], highlights: ["Colombian Emerald", "18K Gold", "GIA Certified"] },
    { name: "Mira Sapphire Earrings", slug: "mira-sapphire-earrings", price: 3650, material: "Platinum · Sapphire", collectionSlug: "signature", images: ["https://images.unsplash.com/photo-1633934542430-0abc5f7eb96b?auto=format&fit=crop&w=800&q=85"], specs: [{ label: "Metal", value: "Platinum" }, { label: "Stone", value: "1.8ct Blue Sapphire" }, { label: "Certification", value: "GIA Certified" }] },
    { name: "Voltige Tennis Bracelet", slug: "voltige-tennis-bracelet", price: 12500, material: "18K Rose Gold · Brilliant", collectionSlug: "signature", images: ["https://images.unsplash.com/photo-1611652022417-a9d9cc861c44?auto=format&fit=crop&w=800&q=85"], specs: [{ label: "Metal", value: "18K Rose Gold" }, { label: "Diamonds", value: "5.6ct Total" }, { label: "Length", value: "18cm" }] },
    { name: "Noor Solitaire Ring", slug: "noor-solitaire-ring", price: 6400, material: "Platinum · D-Flawless", collectionSlug: "wedding", images: ["https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=800&q=85"], specs: [{ label: "Metal", value: "Platinum" }, { label: "Stone", value: "1.5ct D-Flawless Emerald Cut" }, { label: "Certification", value: "GIA Certified" }] },
    { name: "Halo Pendant Necklace", slug: "halo-pendant-necklace", price: 5800, material: "18K White Gold · Pavé", collectionSlug: "everyday", images: ["https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=85"], specs: [{ label: "Metal", value: "18K White Gold" }, { label: "Center Stone", value: "1.0ct Round Brilliant" }] },
    { name: "Diamante Drop Earrings", slug: "diamante-drop-earrings", price: 4150, material: "18K Yellow Gold", collectionSlug: "everyday", images: ["https://images.unsplash.com/photo-1535632787357-5a487c6b57e8?auto=format&fit=crop&w=800&q=85"] },
    { name: "Lumière Bangles", slug: "lumiere-bangles", price: 7700, material: "18K Gold · Engraved", collectionSlug: "signature", images: ["https://images.unsplash.com/photo-1611652022417-abc1f7c9c44?auto=format&fit=crop&w=800&q=85"] },
  ];

  for (const p of products) {
    const col = await prisma.collection.findUnique({ where: { slug: p.collectionSlug } });
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        price: p.price,
        material: p.material,
        images: p.images,
        specs: (p as { specs?: { label: string; value: string }[] }).specs ?? [],
        highlights: (p as { highlights?: string[] }).highlights ?? [],
        collectionId: col?.id,
      },
    });
  }

  console.log("Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
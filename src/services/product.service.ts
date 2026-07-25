import { prisma } from "@/lib/prisma";

export async function getCollections() {
  return prisma.collection.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      image: true,
    },
  });
}

export async function getProducts({
  collectionSlug,
  search,
  page = 1,
  limit = 12,
}: {
  collectionSlug?: string;
  search?: string;
  page?: number;
  limit?: number;
} = {}) {
  const where: Record<string, unknown> = {};
  if (collectionSlug) {
    where.collection = { slug: collectionSlug };
  }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { material: { contains: search, mode: "insensitive" } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        price: true,
        images: true,
        specs: true,
        highlights: true,
        material: true,
        weight: true,
        collection: { select: { name: true, slug: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return { data, total, page, limit };
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      price: true,
      images: true,
      specs: true,
      highlights: true,
      material: true,
      weight: true,
      createdAt: true,
      collection: { select: { name: true, slug: true } },
    },
  });
}

export async function createProduct(input: {
  name: string;
  slug: string;
  description?: string;
  price: number;
  images?: string[];
  specs?: { label: string; value: string }[];
  highlights?: string[];
  material?: string;
  weight?: string;
  collectionId?: string;
}) {
  return prisma.product.create({
    data: input,
    select: { id: true, name: true, slug: true, price: true },
  });
}

export async function createCollection(input: {
  name: string;
  slug: string;
  description?: string;
  image?: string;
}) {
  return prisma.collection.create({
    data: input,
    select: { id: true, name: true, slug: true },
  });
}
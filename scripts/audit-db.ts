import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
(async () => {
  const count = await prisma.product.count();
  console.log("Product count:", count);
  const sample = await prisma.product.findMany({ take: 5, select: { id: true, name: true, slug: true, price: true, images: true } });
  console.log(JSON.stringify(sample, null, 2));
  const collections = await prisma.collection.count();
  console.log("Collection count:", collections);
  await prisma.$disconnect();
})();
import { prisma } from "@/lib/prisma";
import type { OrderStatus } from "@prisma/client";

export interface CreateCustomOrderInput {
  userId: string;
  title: string;
  description: string;
  budget?: number;
  material?: string;
  gemstone?: string;
  deadline?: string;
  image?: string;
  images?: string[];
}

export async function createCustomOrder(input: CreateCustomOrderInput) {
  // images[] is stored via image (existing column) + images (new column — requires migration)
  // In the meantime, concatenate them into a single image record.
  const primaryImage = input.images?.[0] ?? input.image ?? null;

  return prisma.customOrder.create({
    data: {
      userId: input.userId,
      title: input.title,
      description: input.description,
      budget: input.budget,
      material: input.material,
      gemstone: input.gemstone,
      deadline: input.deadline ? new Date(input.deadline) : undefined,
      image: primaryImage,
      status: "PENDING",
    },
    select: {
      id: true,
      title: true,
      description: true,
      budget: true,
      material: true,
      gemstone: true,
      deadline: true,
      image: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function getUserCustomOrders(userId: string) {
  return prisma.customOrder.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      budget: true,
      material: true,
      gemstone: true,
      deadline: true,
      image: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function getAllCustomOrders(page = 1, limit = 20) {
  const [data, total] = await Promise.all([
    prisma.customOrder.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        title: true,
        description: true,
        budget: true,
        material: true,
        gemstone: true,
        deadline: true,
        status: true,
        image: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    }),
    prisma.customOrder.count(),
  ]);
  return { data, total, page, limit };
}

export async function updateCustomOrderStatus(id: string, status: OrderStatus) {
  return prisma.customOrder.update({ where: { id }, data: { status } });
}
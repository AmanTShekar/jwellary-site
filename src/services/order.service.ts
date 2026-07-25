import { prisma } from "@/lib/prisma";
import type { OrderStatus } from "@prisma/client";

export interface CreateOrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface CreateOrderInput {
  userId: string;
  items: CreateOrderItem[];
  notes?: string;
}

export async function createOrder(input: CreateOrderInput) {
  // Server-side price validation — prevent client-submitted price fraud
  const productIds = input.items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, price: true },
  });

  const priceMap = new Map(products.map((p) => [p.id, p.price]));
  const validatedItems = input.items.map((item) => {
    const actualPrice = priceMap.get(item.productId);
    if (!actualPrice) throw new Error(`Product ${item.productId} not found`);
    return { ...item, price: actualPrice };
  });

  const total = validatedItems.reduce((s, i) => s + i.price * i.quantity, 0);

  return prisma.order.create({
    data: {
      userId: input.userId,
      total,
      notes: input.notes,
      status: "PENDING",
      items: {
        create: validatedItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
      },
    },
    select: {
      id: true,
      total: true,
      status: true,
      notes: true,
      createdAt: true,
      items: {
        select: {
          productId: true,
          quantity: true,
          price: true,
          product: { select: { name: true, images: true } },
        },
      },
    },
  });
}

export async function getUserOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      total: true,
      status: true,
      notes: true,
      createdAt: true,
      items: {
        select: {
          quantity: true,
          price: true,
          product: { select: { name: true, images: true } },
        },
      },
    },
  });
}

export async function getOrderById(orderId: string) {
  return prisma.order.findFirst({
    where: { id: orderId },
    select: {
      id: true,
      total: true,
      status: true,
      notes: true,
      createdAt: true,
      updatedAt: true,
      user: { select: { id: true, name: true, email: true, phone: true } },
      items: {
        select: {
          quantity: true,
          price: true,
          product: { select: { name: true, material: true, images: true } },
        },
      },
    },
  });
}

export async function getAllOrders(page = 1, limit = 20) {
  const [data, total] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        total: true,
        status: true,
        notes: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true } },
        items: {
          select: {
            quantity: true,
            price: true,
            product: { select: { name: true } },
          },
        },
      },
    }),
    prisma.order.count(),
  ]);
  return { data, total, page, limit };
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  return prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
}
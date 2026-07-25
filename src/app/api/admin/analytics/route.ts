import { NextResponse } from "next/server";
import { verifySession } from "@/lib/secure-session";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/errors";

export async function GET(req: Request) {
  try {
    const session = await verifySession(req, { requireAdmin: true });
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalOrders, totalRevenue, monthOrders, monthRevenue,
      totalBookings, totalCustomOrders, unreadMessages, totalProducts,
      ordersByStatus, bookingsByStatus, recentOrders,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { total: true } }),
      prisma.order.count({ where: { createdAt: { gte: thisMonth } } }),
      prisma.order.aggregate({ _sum: { total: true }, where: { createdAt: { gte: thisMonth } } }),
      prisma.booking.count(),
      prisma.customOrder.count(),
      prisma.contactMessage.count({ where: { read: false } }),
      prisma.product.count(),
      prisma.order.groupBy({ by: ["status"], _count: true }),
      prisma.booking.groupBy({ by: ["status"], _count: true }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, total: true, status: true, createdAt: true, user: { select: { name: true } } },
      }),
    ]);

    return NextResponse.json({
      totalOrders,
      totalRevenue: totalRevenue._sum.total ?? 0,
      monthOrders,
      monthRevenue: monthRevenue._sum.total ?? 0,
      totalBookings,
      totalCustomOrders,
      unreadMessages,
      totalProducts,
      ordersByStatus: ordersByStatus.reduce((acc, r) => ({ ...acc, [r.status]: r._count }), {} as Record<string, number>),
      bookingsByStatus: bookingsByStatus.reduce((acc, r) => ({ ...acc, [r.status]: r._count }), {} as Record<string, number>),
      recentOrders,
    });
  } catch (err) { return safeError(err); }
}
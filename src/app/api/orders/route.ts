import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifySession } from "@/lib/secure-session";
import { createOrder, getUserOrders } from "@/services/order.service";
import { rateLimit, tooManyRequestsResponse } from "@/lib/rate-limit";
import { sanitizeObject } from "@/lib/input";
import { notifyOrderCreated } from "@/services/email.service";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest, actorFromSession } from "@/services/audit.service";
import { verifyCsrf } from "@/lib/csrf";

const schema = z.object({
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(10), price: z.number().positive() })).min(1),
  notes: z.string().optional(),
});

export async function GET(req: Request) {
  const session = await verifySession(req);
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const orders = await getUserOrders(session.id);
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  if (!(await verifyCsrf(req))) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const session = await verifySession(req);
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  try {
    const rl = rateLimit(req, { limit: 10, windowMs: 10 * 60 * 1000 });
    if (!rl.ok) return tooManyRequestsResponse(rl.resetAt);

    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = schema.safeParse(sanitized);
    if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });

    const idempotencyKey = req.headers.get("idempotency-key");
    if (idempotencyKey) {
      const existing = await prisma.order.findUnique({ where: { idempotencyKey } });
      if (existing) return NextResponse.json({ order: existing }, { status: 200 });
    }

    const order = await createOrder({ userId: session.id, ...parsed.data });

    if (idempotencyKey) {
      await prisma.order.update({ where: { id: order.id }, data: { idempotencyKey } }).catch(() => {});
    }

    const { actorId, actorEmail } = actorFromSession(session);
    audit({ action: "ORDER_CREATED", actorId, actorEmail, resource: "order", resourceId: order.id, details: { total: order.total, items: parsed.data.items.length }, ip: ipFromRequest(req) });

    const user = await prisma.user.findUnique({ where: { id: session.id }, select: { name: true, email: true } });
    if (user) notifyOrderCreated({ userName: user.name ?? "Valued Client", userEmail: user.email, orderId: order.id, total: order.total }).catch(console.error);

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) { return safeError(err); }
}
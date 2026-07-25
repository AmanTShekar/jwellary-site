import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifySession } from "@/lib/secure-session";
import { createCustomOrder, getUserCustomOrders } from "@/services/custom-order.service";
import { rateLimit, tooManyRequestsResponse } from "@/lib/rate-limit";
import { sanitizeObject } from "@/lib/input";
import { notifyCustomOrderCreated } from "@/services/email.service";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest, actorFromSession } from "@/services/audit.service";
import { verifyCsrf } from "@/lib/csrf";
import { urlOrRelative } from "@/lib/validation";

const schema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  budget: z.number().positive().optional(),
  material: z.string().optional(),
  gemstone: z.string().optional(),
  deadline: z.string().optional(),
  image: urlOrRelative.optional(),
  images: z.array(urlOrRelative).max(8).optional(),
});

export async function GET(req: Request) {
  const session = await verifySession(req);
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const orders = await getUserCustomOrders(session.id);
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  if (!(await verifyCsrf(req))) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const session = await verifySession(req);
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = schema.safeParse(sanitized);

    const rl = rateLimit(req, { limit: 5, windowMs: 30 * 60 * 1000 });
    if (!rl.ok) return tooManyRequestsResponse(rl.resetAt);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    const order = await createCustomOrder({ userId: session.id, ...parsed.data });

    const { actorId, actorEmail } = actorFromSession(session);
    audit({
      action: "CUSTOM_ORDER_CREATED",
      actorId,
      actorEmail,
      resource: "custom-order",
      resourceId: order.id,
      details: { title: parsed.data.title },
      ip: ipFromRequest(req),
    });

    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: { name: true, email: true },
    });
    if (user) {
      notifyCustomOrderCreated({
        userName: user.name ?? "Valued Client",
        userEmail: user.email,
        title: parsed.data.title,
        customOrderId: order.id,
      }).catch(console.error);
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return safeError(err);
  }
}
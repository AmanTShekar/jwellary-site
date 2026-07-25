import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySession } from "@/lib/secure-session";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest, actorFromSession } from "@/services/audit.service";

const schema = z.object({
  trackingNumber: z.string().min(1).max(120),
  carrier: z.string().max(60).optional(),
});

export async function PATCH(req: Request) {
  try {
    const session = await verifySession(req, { requireAdmin: true });
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ message: "Missing order id" }, { status: 400 });

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid" }, { status: 400 });

    const order = await prisma.order.update({
      where: { id },
      data: { trackingNumber: parsed.data.trackingNumber, carrier: parsed.data.carrier, status: "IN_PROGRESS" },
    });

    const { actorId, actorEmail } = actorFromSession(session);
    audit({ action: "FULFILLMENT_UPDATED", actorId, actorEmail, resource: "order", resourceId: id, details: { trackingNumber: parsed.data.trackingNumber }, ip: ipFromRequest(req) });

    return NextResponse.json({ order });
  } catch (err) { return safeError(err); }
}
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifySession } from "@/lib/secure-session";
import { getAllCustomOrders, updateCustomOrderStatus } from "@/services/custom-order.service";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest, actorFromSession } from "@/services/audit.service";
import { verifyCsrf } from "@/lib/csrf";
import { paginationSchema } from "@/lib/validation";

const customOrderStatusEnum = z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "IN_PROGRESS"]);

const updateCustomOrderStatusSchema = z.object({
  status: customOrderStatusEnum,
});

export async function GET(req: Request) {
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const { page, limit } = paginationSchema.parse(Object.fromEntries(searchParams));
  const result = await getAllCustomOrders(page, limit);
  return NextResponse.json(result);
}

export async function QUERY(req: Request) {
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { page, limit } = paginationSchema.parse(body);
  const result = await getAllCustomOrders(page, limit);
  return NextResponse.json(result);
}

export async function PATCH(req: NextRequest) {
  if (!(await verifyCsrf(req))) return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "Missing id" }, { status: 400 });
    }

    // Validate status against enum
    const parsed = updateCustomOrderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid status value", errors: parsed.error.flatten() }, { status: 400 });
    }

    const { status } = parsed.data;
    const updated = await updateCustomOrderStatus(id, status);

    const { actorId, actorEmail } = actorFromSession(session);
    audit({ action: "CUSTOM_ORDER_STATUS_CHANGED", actorId, actorEmail, resource: "custom-order", resourceId: id, details: { status }, ip: ipFromRequest(req) });

    return NextResponse.json({ order: updated });
  } catch (err) { return safeError(err); }
}
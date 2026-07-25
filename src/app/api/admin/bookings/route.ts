import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifySession } from "@/lib/secure-session";
import { getAllBookings, updateBookingStatus } from "@/services/booking.service";
import { notifyBookingStatus } from "@/services/email.service";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest, actorFromSession } from "@/services/audit.service";
import { verifyCsrf } from "@/lib/csrf";
import { paginationSchema } from "@/lib/validation";

const bookingStatusEnum = z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"]);

const updateBookingStatusSchema = z.object({
  status: bookingStatusEnum,
});

export async function GET(req: Request) {
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const { page, limit } = paginationSchema.parse(Object.fromEntries(searchParams));
  const result = await getAllBookings(page, limit);
  return NextResponse.json(result);
}

export async function QUERY(req: Request) {
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { page, limit } = paginationSchema.parse(body);
  const result = await getAllBookings(page, limit);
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
    const parsed = updateBookingStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid status value", errors: parsed.error.flatten() }, { status: 400 });
    }

    const { status } = parsed.data;
    const updated = await updateBookingStatus(id, status);

    const { actorId, actorEmail } = actorFromSession(session);
    audit({ action: "BOOKING_STATUS_CHANGED", actorId, actorEmail, resource: "booking", resourceId: id, details: { status }, ip: ipFromRequest(req) });

    const booking = await prisma.booking.findUnique({
      where: { id },
      select: { date: true, type: true, user: { select: { name: true, email: true } } },
    });
    if (booking?.user) {
      notifyBookingStatus({
        userEmail: booking.user.email!,
        userName: booking.user.name ?? "Valued Client",
        type: booking.type,
        date: new Date(booking.date).toLocaleDateString("en-US", {
          weekday: "long", month: "long", day: "numeric",
        }),
        status: status as "CONFIRMED" | "CANCELLED" | "COMPLETED",
      }).catch((err) => {
        if (process.env.NODE_ENV === "development") {
          console.error("Email notification failed:", err);
        }
      });
    }

    return NextResponse.json({ booking: updated });
  } catch (err) { return safeError(err); }
}
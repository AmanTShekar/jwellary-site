import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifySession } from "@/lib/secure-session";
import { createBooking, getUserBookings, cancelBooking } from "@/services/booking.service";
import { rateLimit, tooManyRequestsResponse } from "@/lib/rate-limit";
import { sanitizeObject } from "@/lib/input";
import { notifyBookingCreated } from "@/services/email.service";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest, actorFromSession } from "@/services/audit.service";
import { verifyCsrf } from "@/lib/csrf";

const types = ["APPOINTMENT", "VIEWING", "CONSULTATION"] as const;

const schema = z.object({
  type: z.enum(types),
  date: z.string().min(1, "Date is required"),
  notes: z.string().optional(),
});

export async function GET(req: Request) {
  const session = await verifySession(req);
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const bookings = await getUserBookings(session.id);
  return NextResponse.json({ bookings });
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

    const bookingDate = new Date(parsed.data.date);
    if (bookingDate <= new Date()) return NextResponse.json({ message: "Date must be in the future" }, { status: 400 });

    const booking = await createBooking({ userId: session.id, ...parsed.data });

    const { actorId, actorEmail } = actorFromSession(session);
    audit({ action: "BOOKING_CREATED", actorId, actorEmail, resource: "booking", resourceId: booking.id, details: { type: parsed.data.type, date: parsed.data.date }, ip: ipFromRequest(req) });

    const user = await prisma.user.findUnique({ where: { id: session.id }, select: { name: true, email: true } });
    if (user) {
      notifyBookingCreated({ userName: user.name ?? "Valued Client", userEmail: user.email, type: parsed.data.type, date: bookingDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }), bookingId: booking.id }).catch(console.error);
    }

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) { return safeError(err); }
}

export async function DELETE(req: Request) {
  const session = await verifySession(req);
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ message: "Missing booking id" }, { status: 400 });
  try { await cancelBooking(id, session.id); return NextResponse.json({ success: true }); }
  catch (err) { return safeError(err); }
}
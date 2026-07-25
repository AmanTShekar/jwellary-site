import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { verifySession } from "@/lib/secure-session";
import { prisma } from "@/lib/prisma";
import { sanitizeObject } from "@/lib/input";
import { getPasswordError } from "@/lib/password";
import { rateLimit, tooManyRequestsResponse } from "@/lib/rate-limit";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest, actorFromSession } from "@/services/audit.service";
import { verifyCsrf } from "@/lib/csrf";

const updateSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  phone: z.string().max(20).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

export async function PATCH(req: NextRequest) {
  if (!(await verifyCsrf(req))) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const session = await verifySession(req);
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(req, { limit: 3, windowMs: 15 * 60 * 1000 });
  if (!rl.ok) return tooManyRequestsResponse(rl.resetAt);

  try {
    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = updateSchema.safeParse(sanitized);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid" },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword, ...data } = parsed.data;
    const { actorId, actorEmail } = actorFromSession(session);

    if (newPassword) {
      const pwError = getPasswordError(newPassword);
      if (pwError) {
        return NextResponse.json({ message: pwError }, { status: 400 });
      }

      if (!currentPassword) {
        return NextResponse.json({ message: "Current password is required" }, { status: 400 });
      }
      const user = await prisma.user.findUnique({ where: { id: session.id } });
      if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
        return NextResponse.json({ message: "Current password is incorrect" }, { status: 400 });
      }
      const hashed = await bcrypt.hash(newPassword, 12);
      await prisma.user.update({ where: { id: session.id }, data: { ...data, password: hashed } });

      audit({
        action: "PASSWORD_CHANGED",
        actorId,
        actorEmail,
        resource: "user",
        resourceId: session.id,
        ip: ipFromRequest(req),
      });
    } else {
      await prisma.user.update({ where: { id: session.id }, data });
    }

    const updated = await prisma.user.findUnique({
      where: { id: session.id },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    return safeError(err);
  }
}
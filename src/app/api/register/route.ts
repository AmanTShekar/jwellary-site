import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createUser, getUserByEmail } from "@/services/user.service";
import { rateLimit, tooManyRequestsResponse } from "@/lib/rate-limit";
import { sanitizeObject } from "@/lib/input";
import { getPasswordError } from "@/lib/password";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest } from "@/services/audit.service";
import { verifyCsrf } from "@/lib/csrf";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  phone: z.string().max(30).optional(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export async function POST(req: NextRequest) {
  if (!(await verifyCsrf(req))) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const limit = rateLimit(req, { limit: 5, windowMs: 60 * 60 * 1000 });
  if (!limit.ok) return tooManyRequestsResponse(limit.resetAt);

  try {
    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = schema.safeParse(sanitized);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    // Enforce password strength
    const pwError = getPasswordError(parsed.data.password);
    if (pwError) {
      return NextResponse.json({ message: pwError }, { status: 400 });
    }

    // Check duplicate silently — return same generic response to prevent enumeration
    const existing = await getUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { message: "Unable to register with this email" },
        { status: 409 }
      );
    }

    const user = await createUser(parsed.data);

    audit({
      action: "USER_REGISTERED",
      actorId: user.id,
      actorEmail: parsed.data.email,
      resource: "user",
      resourceId: user.id,
      ip: ipFromRequest(req),
    });

    return NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
  } catch (err) {
    return safeError(err);
  }
}

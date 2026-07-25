import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createContactMessage } from "@/services/contact.service";
import { rateLimit, tooManyRequestsResponse } from "@/lib/rate-limit";
import { sanitizeObject } from "@/lib/input";
import { notifyContact } from "@/services/email.service";
import { safeError } from "@/lib/errors";
import { verifyCsrf } from "@/lib/csrf";

const schema = z.object({
  name: z.string().min(2, "Name is too short").max(80),
  email: z.string().email("Invalid email"),
  subject: z.string().max(120).optional(),
  message: z.string().min(10, "Message must be at least 10 characters").max(2000),
});

export async function POST(req: NextRequest) {
  if (!(await verifyCsrf(req))) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const rl = rateLimit(req, { limit: 5, windowMs: 30 * 60 * 1000 });
  if (!rl.ok) return tooManyRequestsResponse(rl.resetAt);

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

    const message = await createContactMessage(parsed.data);

    notifyContact({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    }).catch(console.error);

    return NextResponse.json({ id: message.id }, { status: 201 });
  } catch (err) {
    return safeError(err);
  }
}

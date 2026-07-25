import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/secure-session";
import { getAllContactMessages, markContactMessageRead, deleteContactMessage } from "@/services/contact.service";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest, actorFromSession } from "@/services/audit.service";
import { verifyCsrf } from "@/lib/csrf";
import { paginationSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const { page, limit } = paginationSchema.parse(Object.fromEntries(searchParams));
  const result = await getAllContactMessages(page, limit);
  return NextResponse.json(result);
}

export async function QUERY(req: Request) {
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { page, limit } = paginationSchema.parse(body);
  const result = await getAllContactMessages(page, limit);
  return NextResponse.json(result);
}

export async function PATCH(req: NextRequest) {
  if (!(await verifyCsrf(req))) return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ message: "Missing id" }, { status: 400 });

    await markContactMessageRead(id);
    return NextResponse.json({ ok: true });
  } catch (err) { return safeError(err); }
}

export async function DELETE(req: NextRequest) {
  if (!(await verifyCsrf(req))) return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ message: "Missing id" }, { status: 400 });

    const { actorId, actorEmail } = actorFromSession(session);
    audit({ action: "MESSAGE_DELETED", actorId, actorEmail, resource: "contact-message", resourceId: id, ip: ipFromRequest(req) });

    await deleteContactMessage(id);
    return NextResponse.json({ ok: true });
  } catch (err) { return safeError(err); }
}
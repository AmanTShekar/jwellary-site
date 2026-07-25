import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifySession } from "@/lib/secure-session";
import { prisma } from "@/lib/prisma";
import { sanitizeObject } from "@/lib/input";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest, actorFromSession } from "@/services/audit.service";
import { verifyCsrf } from "@/lib/csrf";
import { urlOrRelative } from "@/lib/validation";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  name: z.string().min(1).max(80),
  slug: z.string().min(1).max(96),
  description: z.string().max(500).optional(),
  image: urlOrRelative.optional(),
});

const updateSchema = createSchema.partial();

export async function GET(req: Request) {
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const collections = await prisma.collection.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ collections });
}

export async function POST(req: NextRequest) {
  if (!(await verifyCsrf(req))) return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = createSchema.safeParse(sanitized);
    if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid" }, { status: 400 });

    const collection = await prisma.collection.create({ data: parsed.data });

    const { actorId, actorEmail } = actorFromSession(session);
    audit({ action: "COLLECTION_CREATED", actorId, actorEmail, resource: "collection", resourceId: collection.id, details: { name: collection.name }, ip: ipFromRequest(req) });

    return NextResponse.json({ collection }, { status: 201 });
  } catch (err) { return safeError(err); }
}

export async function PATCH(req: NextRequest) {
  if (!(await verifyCsrf(req))) return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ message: "Missing id" }, { status: 400 });

    const body = await req.json();
    const sanitized = sanitizeObject(body);
    const parsed = updateSchema.safeParse(sanitized);
    if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid" }, { status: 400 });

    const collection = await prisma.collection.update({ where: { id }, data: parsed.data });

    const { actorId, actorEmail } = actorFromSession(session);
    audit({ action: "COLLECTION_UPDATED", actorId, actorEmail, resource: "collection", resourceId: id, details: { name: collection.name }, ip: ipFromRequest(req) });

    return NextResponse.json({ collection });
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
    audit({ action: "COLLECTION_DELETED", actorId, actorEmail, resource: "collection", resourceId: id, ip: ipFromRequest(req) });

    await prisma.product.updateMany({ where: { collectionId: id }, data: { collectionId: null } });
    await prisma.collection.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) { return safeError(err); }
}
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifySession } from "@/lib/secure-session";
import { prisma } from "@/lib/prisma";
import { sanitizeObject } from "@/lib/input";
import { safeError } from "@/lib/errors";
import { audit, ipFromRequest, actorFromSession } from "@/services/audit.service";
import { verifyCsrf } from "@/lib/csrf";
import { urlOrRelative, paginationSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  name: z.string().min(1).max(120),
  slug: z.string().min(1).max(96),
  description: z.string().max(2000).optional(),
  price: z.number().positive(),
  images: z.array(urlOrRelative).optional(),
  specs: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
  highlights: z.array(z.string()).optional(),
  material: z.string().max(80).optional(),
  weight: z.string().max(40).optional(),
  collectionId: z.string().optional(),
});

const updateSchema = createSchema.partial();

export async function GET(req: Request) {
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const { page, limit } = paginationSchema.parse(Object.fromEntries(searchParams));

  const [data, total] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: { collection: { select: { id: true, name: true } } },
    }),
    prisma.product.count(),
  ]);
  return NextResponse.json({ data, total, page, limit });
}

export async function QUERY(req: Request) {
  const session = await verifySession(req, { requireAdmin: true });
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { page, limit } = paginationSchema.parse(body);

  const [data, total] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: { collection: { select: { id: true, name: true } } },
    }),
    prisma.product.count(),
  ]);
  return NextResponse.json({ data, total, page, limit });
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

    const product = await prisma.product.create({ data: parsed.data });

    const { actorId, actorEmail } = actorFromSession(session);
    audit({ action: "PRODUCT_CREATED", actorId, actorEmail, resource: "product", resourceId: product.id, details: { name: product.name }, ip: ipFromRequest(req) });

    return NextResponse.json({ product }, { status: 201 });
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

    const product = await prisma.product.update({ where: { id }, data: parsed.data });

    const { actorId, actorEmail } = actorFromSession(session);
    audit({ action: "PRODUCT_UPDATED", actorId, actorEmail, resource: "product", resourceId: id, details: { name: product.name }, ip: ipFromRequest(req) });

    return NextResponse.json({ product });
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
    audit({ action: "PRODUCT_DELETED", actorId, actorEmail, resource: "product", resourceId: id, ip: ipFromRequest(req) });

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) { return safeError(err); }
}
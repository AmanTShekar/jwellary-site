import { NextResponse } from "next/server";
import { verifySession } from "@/lib/secure-session";
import { prisma } from "@/lib/prisma";
import { safeError } from "@/lib/errors";
import { generateInvoicePdf } from "@/services/pdf.service";

export async function GET(req: Request) {
  try {
    const session = await verifySession(req, { requireAdmin: true });
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ message: "Missing order id" }, { status: 400 });

    const order = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true, total: true, status: true, createdAt: true, notes: true, invoicePdf: true,
        user: { select: { name: true, email: true, phone: true } },
        items: { select: { quantity: true, price: true, product: { select: { name: true } } } },
      },
    });
    if (!order) return NextResponse.json({ message: "Order not found" }, { status: 404 });

    if (order.invoicePdf) {
      const buffer = Buffer.from(order.invoicePdf, "base64");
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="levor-order-${order.id.slice(0, 8)}.pdf"`,
        },
      });
    }

    const buffer = await generateInvoicePdf(order);
    const invoiceB64 = buffer.toString("base64");

    await prisma.order.update({ where: { id }, data: { invoicePdf: invoiceB64 } }).catch(() => {});

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="levor-order-${order.id.slice(0, 8)}.pdf"`,
      },
    });
  } catch (err) { return safeError(err); }
}
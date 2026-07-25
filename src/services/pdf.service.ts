import PDFDocument from "pdfkit";
import { formatDate, formatPrice } from "@/lib/utils";

interface OrderInvoiceData {
  id: string;
  total: number;
  status: string;
  createdAt: Date;
  notes?: string | null;
  user: { name: string | null; email: string; phone?: string | null } | null;
  items: { quantity: number; price: number; product: { name: string } | null }[];
}

const GOLD = "#c9a961";
const DARK = "#0a0a0a";
const GRAY = "#6b6b6b";

export async function generateInvoicePdf(order: OrderInvoiceData): Promise<Buffer> {
  const doc = new PDFDocument({
    size: "A4",
    margin: 60,
    info: {
      Title: `LEVOR Order #${order.id.slice(0, 8)}`,
      Author: "LEVOR Jewellery",
    },
  });

  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const streamEnd = new Promise<Buffer>((resolve) => { doc.on("end", () => resolve(Buffer.concat(chunks))); });

  doc.fontSize(28).fillColor(DARK).text("LEVOR", { align: "center" });
  doc.moveDown(0.3);
  doc.fontSize(9).fillColor(GOLD).text("ORDER INVOICE", { align: "center", characterSpacing: 4 });
  doc.moveDown(0.5);
  doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor(GOLD).lineWidth(0.5).stroke();
  doc.moveDown(1);

  doc.fontSize(9).fillColor(GRAY);
  doc.text(`Order ID: #${order.id.slice(0, 8).toUpperCase()}`, { continued: true }).fillColor(DARK);
  doc.text(`Date: ${formatDate(order.createdAt)}`, { align: "right" });
  doc.moveDown(0.3);
  doc.fillColor(GRAY).text(`Status: ${order.status}`, { continued: true }).fillColor(DARK);
  doc.text(`Total: ${formatPrice(order.total)}`, { align: "right" });
  doc.moveDown(0.8);

  doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor(GOLD).lineWidth(0.3).stroke();
  doc.moveDown(0.8);
  doc.fontSize(11).fillColor(DARK).text("Customer Details");
  doc.moveDown(0.4);
  doc.fontSize(9);
  if (order.user) {
    doc.fillColor(GRAY).text(`Name: ${order.user.name ?? "-"}`);
    doc.fillColor(GRAY).text(`Email: ${order.user.email}`, { indent: 20 });
    doc.moveDown(0.2);
    doc.fillColor(GRAY).text(`Phone: ${order.user.phone ?? "-"}`);
  }
  doc.moveDown(0.8);

  doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor(GOLD).lineWidth(0.3).stroke();
  doc.moveDown(0.8);
  doc.fontSize(11).fillColor(DARK).text("Order Items");
  doc.moveDown(0.5);

  doc.fontSize(8).fillColor(GOLD);
  doc.text("Item", 60, doc.y, { width: 200 });
  doc.text("Qty", 280, doc.y, { width: 40, align: "center" });
  doc.text("Price", 330, doc.y, { width: 80, align: "right" });
  doc.text("Total", 440, doc.y, { width: 95, align: "right" });
  doc.moveDown(0.3);
  doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor(GRAY).lineWidth(0.2).stroke();
  doc.moveDown(0.5);

  order.items.forEach((item) => {
    doc.fontSize(9).fillColor(DARK);
    doc.text(item.product?.name ?? "Product", 60, doc.y, { width: 200 });
    doc.text(String(item.quantity), 280, doc.y, { width: 40, align: "center" });
    doc.text(formatPrice(item.price), 330, doc.y, { width: 80, align: "right" });
    doc.text(formatPrice(item.price * item.quantity), 440, doc.y, { width: 95, align: "right" });
    doc.moveDown(0.3);
  });

  doc.moveDown(0.3);
  doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor(GRAY).lineWidth(0.2).stroke();
  doc.moveDown(0.5);

  doc.fontSize(10).fillColor(DARK).text("Total", 400, doc.y, { width: 60 });
  doc.fontSize(12).fillColor(GOLD).text(formatPrice(order.total), 440, doc.y, { width: 95, align: "right" });
  doc.moveDown(1.2);

  doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor(GOLD).lineWidth(0.3).stroke();
  doc.moveDown(0.5);
  doc.fontSize(8).fillColor(GRAY);
  doc.text("LEVOR Jewellery — Elevating Boutique Luxury", { align: "center" });
  doc.text("hello@levor.com", { align: "center" });
  const address = process.env.BUSINESS_ADDRESS || "Your Address Here";
  const phone = process.env.BUSINESS_PHONE || "+91 00000 00000";
  doc.text(address, { align: "center" });
  doc.text(phone, { align: "center" });
  doc.text(`Generated ${formatDate(new Date())}`, { align: "center" });

  doc.end();
  return streamEnd;
}
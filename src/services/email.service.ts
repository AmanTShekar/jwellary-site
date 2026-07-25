// URL must be configured via NEXT_PUBLIC_APP_URL (frontend) or APP_URL (server)
// Falls back to localhost:3000 for development only
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "http://localhost:3000";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@levor.com";
const FROM_EMAIL = process.env.FROM_EMAIL ?? "noreply@levor.com";

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

type StatusChange = "CONFIRMED" | "CANCELLED" | "COMPLETED" | "IN_PROGRESS";

const STATUS_LABELS: Record<string, string> = {
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
  COMPLETED: "Completed",
  IN_PROGRESS: "In Progress",
};

async function send(payload: EmailPayload): Promise<void> {
  if (process.env.RESEND_API_KEY) {
    // Production: use Resend
    try {
      const { error } = await (
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: FROM_EMAIL,
            to: payload.to,
            subject: payload.subject,
            html: payload.html,
          }),
        })
      ).json();
      if (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("Email send failed:", error);
        }
        throw new Error(`Email send failed: ${error}`);
      }
    } catch (err) {
      if (process.env.NODE_ENV === "development") {
        console.error("Email service error:", err);
      }
      throw err;
    }
  } else {
    // Development: log to console
    if (process.env.NODE_ENV === "development") {
      console.log("━━━━ Email (Dev Mode) ━━━━");
      console.log("To:     ", payload.to);
      console.log("Subject:", payload.subject);
      console.log("Body:   ", payload.html.replace(/<[^>]*>/g, "").trim());
      console.log("━━━━━━━━━━━━━━━━━━━━━━");
    }
  }
}

/* ── Templates ── */

function layout(body: string): string {
  return `<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#0a0a0a;color:#f5f1e8;font-family:Georgia,serif;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:48px 24px;">
<table width="520" cellpadding="0" cellspacing="0" style="border:1px solid #2a2a2a;background:#141414;">
<tr><td style="padding:40px 36px 20px;text-align:center;border-bottom:1px solid #c9a961;">
<p style="font-size:24px;letter-spacing:6px;margin:0;color:#f5f1e8;font-family:Georgia,serif;">LEVOR</p>
</td></tr>
<tr><td style="padding:36px;">${body}</td></tr>
<tr><td style="padding:20px 36px;text-align:center;border-top:1px solid #2a2a2a;">
<p style="margin:0;font-size:11px;color:#6b6b6b;font-family:Arial,sans-serif;">
LEVOR Jewellery · hello@levor.com
</p></td></tr>
</table></td></tr></table></body></html>`;
}

function button(href: string, text: string): string {
  return `<table cellpadding="0" cellspacing="0" style="margin:24px auto;">
<tr><td style="background:#c9a961;border-radius:0;padding:14px 32px;">
<a href="${href}" target="_blank" style="color:#0a0a0a;text-decoration:none;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-family:Arial,sans-serif;">${text}</a>
</td></tr></table>`;
}

/* ── Notifications ── */

export async function notifyBookingCreated(params: {
  userName: string;
  userEmail: string;
  type: string;
  date: string;
  bookingId: string;
}) {
  const body = `
    <h2 style="font-family:Georgia,serif;color:#f5f1e8;margin:0 0 16px;font-size:20px;">Booking Request Received</h2>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">
      Dear ${params.userName},
    </p>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">
      Your <strong style="color:#c9a961;">${params.type}</strong> has been scheduled for <strong style="color:#c9a961;">${params.date}</strong>.
      Our team will review and confirm shortly.
    </p>
    ${button(`${APP_URL}/account#bookings`, "View My Bookings")}
    <p style="font-size:12px;color:#6b6b6b;font-family:Arial,sans-serif;margin-top:24px;">
      Reference: #${params.bookingId.slice(0, 8).toUpperCase()}
    </p>`;

  await Promise.all([
    send({ to: params.userEmail, subject: "Your LEVOR Booking — Awaiting Confirmation", html: layout(body) }),
    send({ to: ADMIN_EMAIL, subject: "New Booking — Needs Review", html: layout(`<h2 style="font-family:Georgia,serif;color:#f5f1e8;margin:0 0 16px;font-size:20px;">New Booking</h2><p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">${params.userName} (${params.userEmail}) booked a <strong style="color:#c9a961;">${params.type}</strong> on ${params.date}.</p>${button(`${APP_URL}/admin?tab=bookings`, "Review Booking")}`) }),
  ]);
}

export async function notifyBookingStatus(params: {
  userEmail: string;
  userName: string;
  type: string;
  date: string;
  status: StatusChange;
}) {
  const body = `
    <h2 style="font-family:Georgia,serif;color:#f5f1e8;margin:0 0 16px;font-size:20px;">Booking ${STATUS_LABELS[params.status]}</h2>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">
      Dear ${params.userName},
    </p>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">
      Your <strong style="color:#c9a961;">${params.type}</strong> scheduled for <strong style="color:#c9a961;">${params.date}</strong>
      has been <strong style="color:${params.status === "CONFIRMED" ? "#10b981" : "#ef4444"}">${STATUS_LABELS[params.status].toLowerCase()}</strong>.
    </p>`;

  await send({ to: params.userEmail, subject: `Booking ${STATUS_LABELS[params.status]} — LEVOR`, html: layout(body) });
}

export async function notifyOrderCreated(params: {
  userName: string;
  userEmail: string;
  orderId: string;
  total: number;
}) {
  const body = `
    <h2 style="font-family:Georgia,serif;color:#f5f1e8;margin:0 0 16px;font-size:20px;">Order Confirmed</h2>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">Dear ${params.userName},</p>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">
      Your order of <strong style="color:#c9a961;">$${params.total.toLocaleString()}</strong> has been placed.
      We'll update you as it progresses.
    </p>
    ${button(`${APP_URL}/account#orders`, "View My Orders")}
    <p style="font-size:12px;color:#6b6b6b;font-family:Arial,sans-serif;margin-top:24px;">Reference: #${params.orderId.slice(0, 8).toUpperCase()}</p>`;

  await Promise.all([
    send({ to: params.userEmail, subject: "Order Placed — LEVOR", html: layout(body) }),
    send({ to: ADMIN_EMAIL, subject: "New Order — Needs Fulfillment", html: layout(`<h2 style="font-family:Georgia,serif;color:#f5f1e8;margin:0 0 16px;font-size:20px;">New Order</h2><p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">${params.userName} placed order #${params.orderId.slice(0, 8).toUpperCase()} — $${params.total.toLocaleString()}.</p>${button(`${APP_URL}/admin?tab=orders`, "Review Order")}`) }),
  ]);
}

export async function notifyOrderStatus(params: {
  userEmail: string;
  userName: string;
  orderId: string;
  status: StatusChange;
}) {
  const body = `
    <h2 style="font-family:Georgia,serif;color:#f5f1e8;margin:0 0 16px;font-size:20px;">Order ${STATUS_LABELS[params.status]}</h2>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">Dear ${params.userName},</p>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">
      Order <strong style="color:#c9a961;">#${params.orderId.slice(0, 8).toUpperCase()}</strong> has been
      <strong style="color:${params.status === "CONFIRMED" ? "#10b981" : params.status === "COMPLETED" ? "#c9a961" : "#ef4444"}">${STATUS_LABELS[params.status].toLowerCase()}</strong>.
    </p>`;

  await send({ to: params.userEmail, subject: `Order ${STATUS_LABELS[params.status]} — LEVOR`, html: layout(body) });
}

export async function notifyCustomOrderCreated(params: {
  userName: string;
  userEmail: string;
  title: string;
  customOrderId: string;
}) {
  const body = `
    <h2 style="font-family:Georgia,serif;color:#f5f1e8;margin:0 0 16px;font-size:20px;">Custom Order Received</h2>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">Dear ${params.userName},</p>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">
      Thank you for your bespoke request — <strong style="color:#c9a961;">"${params.title}"</strong>.
      Our designers will respond within 48 hours.
    </p>
    ${button(`${APP_URL}/account`, "My Account")}`;

  await Promise.all([
    send({ to: params.userEmail, subject: "Custom Order Received — LEVOR", html: layout(body) }),
    send({ to: ADMIN_EMAIL, subject: "New Custom Order — Needs Design Review", html: layout(`<h2 style="font-family:Georgia,serif;color:#f5f1e8;margin:0 0 16px;font-size:20px;">Custom Order</h2><p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">${params.userName} submitted "<strong style="color:#c9a961;">${params.title}</strong>".</p>${button(`${APP_URL}/admin?tab=custom`, "Review Request")}`) }),
  ]);
}

export async function notifyContact(params: {
  name: string;
  email: string;
  subject?: string;
  message: string;
}) {
  const body = `
    <h2 style="font-family:Georgia,serif;color:#f5f1e8;margin:0 0 16px;font-size:20px;">New Enquiry</h2>
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;"><strong>From:</strong> ${params.name} (${params.email})</p>
    ${params.subject ? `<p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;"><strong>Subject:</strong> ${params.subject}</p>` : ""}
    <p style="font-size:14px;color:#a0a0a0;line-height:1.6;font-family:Arial,sans-serif;">${params.message}</p>`;

  await send({ to: ADMIN_EMAIL, subject: "New Contact Enquiry — LEVOR", html: layout(body) });
}

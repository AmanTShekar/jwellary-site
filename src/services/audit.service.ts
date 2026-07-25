import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export interface AuditEntry {
  action: string;
  actorId: string;
  actorEmail: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ip?: string;
}

export function audit(entry: AuditEntry): void {
  const log = {
    timestamp: new Date().toISOString(),
    ...entry,
  };

  if (process.env.NODE_ENV === "development") {
    console.log("[AUDIT]", JSON.stringify(log, null, 2));
  }

  prisma.auditLog
    .create({
      data: {
        action: entry.action,
        actorId: entry.actorId,
        actorEmail: entry.actorEmail,
        resource: entry.resource,
        resourceId: entry.resourceId,
        details: entry.details as Prisma.InputJsonValue,
        ip: entry.ip,
      },
    })
    .catch((err) => {
      // Log audit failures in development; in production, silently ignore to avoid disrupting user operations
      if (process.env.NODE_ENV === "development") {
        console.error("[AUDIT ERROR]", err);
      }
    });
}

export function ipFromRequest(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export function actorFromSession(session: { id?: string; email?: string }): {
  actorId: string;
  actorEmail: string;
} {
  return {
    actorId: session?.id ?? "unknown",
    actorEmail: session?.email ?? "unknown",
  };
}
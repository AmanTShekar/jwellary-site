import type { Role } from "@prisma/client";

export const isAdmin = (role?: string | null): boolean => role === "ADMIN";

export const requireAdmin = (role?: string | null): void => {
  if (!isAdmin(role)) {
    throw new Error("Unauthorized: admin access required");
  }
};

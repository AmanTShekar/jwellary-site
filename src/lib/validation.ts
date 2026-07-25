import { z } from "zod";

// Pagination validation - prevents DoS via excessive limit/offset values
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().max(10000).default(1),
  limit: z.coerce.number().int().positive().min(1).max(100).default(50),
});

export type Pagination = z.infer<typeof paginationSchema>;

export const urlOrRelative = z.string().refine((v) => {
  if (!v) return true;
  try {
    const u = new URL(v);
    return ["http:", "https:"].includes(u.protocol);
  } catch {
    return /^\/[^\/].*$/.test(v) || v.startsWith("/");
  }
}, "Must be a valid http(s) URL or relative path");
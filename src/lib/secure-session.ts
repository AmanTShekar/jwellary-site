import { auth } from "@/lib/auth.config";
import { buildFingerprint, verifyFingerprint } from "@/lib/session-fingerprint";
import { isAdmin } from "@/lib/auth";

interface VerifiedSession {
  id: string;
  email: string;
  role: string;
  name?: string | null;
}

/**
 * Returns the authenticated session data IF:
 *  - Signed in
 *  - Session fingerprint matches (stolen cookie on another device → refused)
 *  - If requireAdmin, the role is ADMIN
 *
 * Returns null if any check fails.
 * Use this INSTEAD of `auth()` in EVERY protected API route.
 */
export async function verifySession(req: Request, { requireAdmin = false }: { requireAdmin?: boolean } = {}) {
  const session = await auth();
  if (!session?.user?.id) return null;

  // Fingerprint — stolen cookie on different device/browser fails here
  const storedFp = (session.user as { fp?: string }).fp;
  if (!storedFp) return null;

  const currentFp = buildFingerprint(req);
  if (!verifyFingerprint(req, storedFp)) {
    return null;
  }

  const role = (session.user as { role?: string }).role;
  if (requireAdmin && !isAdmin(role)) return null;

  return {
    id: (session.user as { id?: string }).id!,
    email: (session.user as { email?: string }).email!,
    role: role ?? "USER",
    name: (session.user as { name?: string | null }).name,
  };
}
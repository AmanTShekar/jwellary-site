import crypto from "crypto";

/**
 * Session fingerprinting — binds a session token to the client's
 * User-Agent + IP prefix (/24 IPv4 or /48 IPv6).
 *
 * A stolen cookie used on a different browser/device will fail
 * fingerprint validation and the session is force-expired.
 *
 * This adds defense-in-depth on top of HttpOnly + Secure + SameSite=strict cookies.
 */

// Take first 3 octets of IPv4 (e.g. 192.168.1.x → 192.168.1)
// or first 48 bits of IPv6 (first 3 hex groups)
function ipPrefix(ip: string): string {
  if (!ip || ip === "unknown") {
    // Unknown IPs (e.g., proxies, VPNs) get a unique random hash so all unknowns don't match
    return crypto.randomBytes(16).toString("hex");
  }
  // IPv4
  const v4 = ip.match(/^(\d{1,3}\.\d{1,3}\.\d{1,3})\.(\d{1,3})$/);
  if (v4) return v4[1];
  // IPv6 — take first 3 groups
  const v6 = ip.split(":").slice(0, 3).join(":");
  if (v6.includes(":")) return v6;
  return crypto.randomBytes(16).toString("hex");
}

function hash(value: string): string {
  return crypto.createHash("sha256").update(value).update(process.env.AUTH_SECRET ?? "").digest("hex").slice(0, 32);
}

/**
 * Build a fingerprint hash from request headers + IP.
 * Used at sign-in (stored in JWT) and at every session check (must match).
 */
export function buildFingerprint(req: Request): string {
  const userAgent = req.headers.get("user-agent") ?? "unknown";
  const forwarded = req.headers.get("x-forwarded-for") ?? "unknown";
  const ip = forwarded.split(",")[0]?.trim() ?? "unknown";

  // /24 prefix allows mobile network switches within same ISP range
  // UA + IP prefix must match — stolen cookie on different browser/device fails
  return hash(`${userAgent}::${ipPrefix(ip)}`);
}

/**
 * Verify a stored fingerprint matches the current request.
 * Returns true if valid, false if session should be invalidated.
 */
export function verifyFingerprint(req: Request, stored: string): boolean {
  if (!stored) return false;
  const current = buildFingerprint(req);
  // Constant-time comparison to prevent timing attacks
  if (current.length !== stored.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(current), Buffer.from(stored));
  } catch {
    return false;
  }
}

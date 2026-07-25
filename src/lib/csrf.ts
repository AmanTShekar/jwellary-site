import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

const CSRF_COOKIE = "csrf-token";
const CSRF_HEADER = "x-csrf-token";

export async function issueCsrfToken(): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const c = await cookies();
  c.set(CSRF_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 30,
  });
  return token;
}

export async function getCsrfToken(): Promise<string | null> {
  const c = await cookies();
  return c.get(CSRF_COOKIE)?.value ?? null;
}

export async function verifyCsrf(req: NextRequest): Promise<boolean> {
  const headerToken = req.headers.get(CSRF_HEADER);
  const cookieToken = (await cookies()).get(CSRF_COOKIE)?.value;
  if (!headerToken || !cookieToken) return false;
  if (headerToken.length !== cookieToken.length) return false;
  let diff = 0;
  for (let i = 0; i < headerToken.length; i++) {
    diff |= headerToken.charCodeAt(i) ^ cookieToken.charCodeAt(i);
  }
  return diff === 0 && headerToken === cookieToken;
}
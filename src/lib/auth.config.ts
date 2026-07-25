import NextAuth, { type DefaultSession } from "next-auth";
import type { JWT } from "@auth/core/jwt";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { audit } from "@/services/audit.service";
import { buildFingerprint } from "@/lib/session-fingerprint";

// Augment NextAuth types for our custom fields
declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      role: string;
      fp: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    email: string;
    name?: string | null;
    role: string;
    rememberMe?: boolean;
    fp?: string;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: string;
    rememberMe: boolean;
    createdAt: number;
    fp: string;
  }
}

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;
const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30 days (max — non-remember-me expires earlier via JWT check)
const JWT_MAX_AGE = 30 * 24 * 60 * 60;

// IP-based rate limiting for login attempts
const loginRateStore = new Map<string, { count: number; resetAt: number }>();
const LOGIN_RATE_LIMIT = 10;
const LOGIN_RATE_WINDOW = 15 * 60 * 1000;

function checkLoginRate(ip: string): boolean {
  const now = Date.now();
  const entry = loginRateStore.get(ip);
  if (!entry || entry.resetAt < now) {
    loginRateStore.set(ip, { count: 1, resetAt: now + LOGIN_RATE_WINDOW });
    return true;
  }
  entry.count++;
  return entry.count <= LOGIN_RATE_LIMIT;
}

// Periodic cleanup for rate-limit store
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, val] of loginRateStore) {
      if (val.resetAt < now) loginRateStore.delete(key);
    }
  }, 10 * 60 * 1000);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma) as never,
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE,
  },
  jwt: {
    maxAge: JWT_MAX_AGE,
  },
  pages: { signIn: "/login" },
  cookies: {
    sessionToken: {
      name: "__Secure-next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        secure: true,
      },
    },
    callbackUrl: {
      name: "__Secure-next-auth.callback-url",
      options: {
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        secure: true,
      },
    },
    csrfToken: {
      name: "__Host-next-auth.csrf-token",
      options: {
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        secure: true,
      },
    },
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        rememberMe: { label: "Remember Me", type: "checkbox" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        const ip =
          req?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          "unknown";
        if (!checkLoginRate(ip)) {
          throw new Error("TOO_MANY_REQUESTS");
        }

        const email = String(credentials.email).toLowerCase().trim();
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
          try {
            audit({
              action: "LOGIN_FAILED",
              actorId: "unknown",
              actorEmail: email ?? "unknown",
              resource: "user",
              ip,
            });
          } catch {}
          return null;
        }

        // Account lockout check
        if (
          user.loginAttempts >= MAX_LOGIN_ATTEMPTS &&
          user.lockoutUntil &&
          user.lockoutUntil > new Date()
        ) {
          audit({
            action: "LOGIN_BLOCKED",
            actorId: user.id,
            actorEmail: user.email,
            resource: "user",
            resourceId: user.id,
            details: { reason: "account_locked" },
            ip,
          });
          throw new Error("ACCOUNT_LOCKED");
        }

        const valid = await bcrypt.compare(
          String(credentials.password),
          user.password
        );
        if (!valid) {
          const attempts = user.loginAttempts + 1;
          const lockout =
            attempts >= MAX_LOGIN_ATTEMPTS
              ? new Date(Date.now() + LOCKOUT_DURATION_MS)
              : null;
          await prisma.user.update({
            where: { id: user.id },
            data: { loginAttempts: attempts, lockoutUntil: lockout },
          });
          try {
            audit({
              action: "LOGIN_FAILED",
              actorId: "unknown",
              actorEmail: email,
              resource: "user",
              ip,
            });
          } catch {}
          return null;
        }

        if (user.loginAttempts > 0) {
          await prisma.user.update({
            where: { id: user.id },
            data: { loginAttempts: 0, lockoutUntil: null },
          });
        }

        audit({
          action: "LOGIN_SUCCESS",
          actorId: user.id,
          actorEmail: user.email,
          resource: "user",
          resourceId: user.id,
          details: { role: user.role },
          ip,
        });

        // Compute session fingerprint — binds the JWT to this browser's
        // User-Agent + IP-prefix so stolen cookies don't work elsewhere.
        const fingerprint = buildFingerprint(req);

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          role: user.role,
          rememberMe: credentials.rememberMe === "true",
          fp: fingerprint,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user && trigger === "signIn") {
        token.id = user.id;
        token.role = user.role;
        token.rememberMe = user.rememberMe ?? false;
        token.createdAt = Math.floor(Date.now() / 1000);
        token.fp = user.fp ?? "";
      }

      // Non-remember-me sessions: invalidate after 24 hours
      if (!token.rememberMe && token.createdAt) {
        const oneDay = 24 * 60 * 60;
        const now = Math.floor(Date.now() / 1000);
        if (now - token.createdAt > oneDay) {
          return null;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.fp = token.fp;
      }
      return session;
    },
  },
  trustHost: true,
});

import { NextResponse } from "next/server";

/**
 * Safely handle errors in API routes.
 * Never exposes stack traces or internal details to the client.
 */
export function safeError(error: unknown, fallback = "Something went wrong"): NextResponse {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : fallback;

  // Determine status based on known error patterns (safe messages only)
  let status = 500;

  if (message.includes("Unauthorized") || message.includes("unauthorized")) {
    status = 401;
  } else if (message.includes("Forbidden") || message.includes("forbidden")) {
    status = 403;
  } else if (message.includes("not found") || message.includes("Not found") || message.includes("NotFound")) {
    status = 404;
  } else if (
    message.includes("already registered") ||
    message.includes("already exists")
  ) {
    status = 409;
  } else if (message.includes("Invalid") || message.includes("invalid") || message.includes("required")) {
    status = 400;
  }

  // Only return known-safe messages; hide everything else
  const SAFE_MESSAGES = new Set([
    "Unauthorized",
    "Forbidden",
    "Not found",
    "Email already registered",
    "Email already exists",
    "Invalid email or password",
    "Current password is incorrect",
    "Account locked due to multiple failed attempts",
    "Too many requests",
    "Too many requests. Please try again later.",
    "Invalid input",
    "Missing id",
    "Missing order id",
    "Missing booking id",
    "No file provided",
  ]);

  const safeMessage = SAFE_MESSAGES.has(message) ? message : fallback;

  return NextResponse.json({ message: safeMessage }, { status });
}

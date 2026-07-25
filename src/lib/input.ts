const SCRIPT_PATTERN = /<[^>]*>/g;
const ANGLE_BRACKETS = /[<>]/g;

/**
 * Strip HTML tags and trim whitespace.
 */
export function sanitize(value: string): string {
  return value.replace(SCRIPT_PATTERN, "").replace(ANGLE_BRACKETS, "").trim();
}

/**
 * Validate a URL is safe (http/https only, no javascript: or data:).
 */
export function isValidImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Recursively sanitize all string fields in an object.
 */
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (typeof val === "string") {
      result[key] = sanitize(val);
    } else if (val !== null && typeof val === "object" && !Array.isArray(val)) {
      result[key] = sanitizeObject(val as Record<string, unknown>);
    } else if (Array.isArray(val)) {
      result[key] = val.map((item) =>
        typeof item === "string"
          ? sanitize(item)
          : item !== null && typeof item === "object"
            ? sanitizeObject(item as Record<string, unknown>)
            : item
      );
    } else {
      result[key] = val;
    }
  }
  return result as T;
}
